import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { checkSources, compatibility, ffiVersion, manifest, matrix, nativeInputs, npmReadme, pkg, resourceIndex } from '../scripts/contract.mjs'
import lock from '../package-lock.json' with { type: 'json' }

test('manifest, platform matrix, language rules and dependency locks agree', () => {
  checkSources()
  assert.equal(lock.packages[''].version, pkg.version)
  for (const { target } of matrix) {
    const binding = target.replace(/^windows-/, 'win32-').replace(/^macos-/, 'darwin-')
    const dep = lock.packages['node_modules/@koromix/koffi-' + binding]
    assert.equal(dep?.version, pkg.devDependencies.koffi, target)
    assert(dep.integrity.startsWith('sha512-'))
  }
  const header = compatibility(manifest)
  assert.equal(header.id, manifest.id)
  assert.equal(header.protocol, manifest.protocol)
  assert.deepEqual(header.engines, manifest.engines)
  assert(!Object.hasOwn(header, 'tools'))
  assert(!Object.hasOwn(header, 'registration'))
})

test('native cache survives package bumps and checkout line endings but tracks FFI and binding changes', t => {
  const dir = mkdtempSync(path.join(tmpdir(), 'codekit-inputs-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  mkdirSync(path.join(dir, 'codekit-ffi'))
  mkdirSync(path.join(dir, 'scripts'))
  writeFileSync(path.join(dir, 'scripts/prepare-target.mjs'), '')
  const file = path.join(dir, 'codekit-ffi/lib.rs')
  writeFileSync(file, 'fn example() {}\n')
  const initial = nativeInputs(dir)
  const packages = structuredClone(lock.packages)
  packages[''].version = '9.8.7'
  writeFileSync(file, 'fn example() {}\r\n')
  assert.equal(nativeInputs(dir, packages), initial)
  packages['node_modules/koffi'].integrity = 'changed'
  assert.notEqual(nativeInputs(dir, packages), initial)
  writeFileSync(file, 'fn changed() {}\n')
  assert.notEqual(nativeInputs(dir), initial)
})

test('packaging fails closed for missing, duplicate or mixed native resources', () => {
  const inputs = nativeInputs()
  const records = matrix.map(({ target }) => ({ target, ffiVersion, inputs, sha256: 'a'.repeat(64) }))
  assert.equal(resourceIndex(records).ffiVersion, ffiVersion)
  assert.throws(() => resourceIndex(records.slice(1)))
  assert.throws(() => resourceIndex(records.map(record => ({ ...record, target: records.at(-1).target }))))
  for (const invalid of [{ ffiVersion: 'other' }, { inputs: 'other' }, { sha256: 'bad' }, { target: 'other' }]) {
    assert.throws(() => resourceIndex(records.map(record => ({ ...record, ...invalid }))))
  }
})

test('localized READMEs link to each other and describe the declared tools and protocol', () => {
  const pages = readdirSync('.').filter(name => /^README\.[\w-]+\.md$/.test(name))
  const read = name => readFileSync(name, 'utf8')
  assert.equal(read('README.md'), read('README.en.md'))
  for (const name of pages) {
    const page = read(name)
    const npmPage = npmReadme(page)
    assert(!/\]\((?!https:\/\/)/.test(npmPage), name + ' has local links on npm')
    assert(npmPage.includes('src="https://raw.githubusercontent.com/'), name)
    const nav = page.split('</div>')[0]
    for (const other of pages) if (other !== name) assert(nav.includes('](' + other + ')'), name + ' → ' + other)
    for (const match of page.matchAll(/(?:\]\(|src=")([^")]+)[")]/g)) {
      if (!match[1].startsWith('https://')) assert(existsSync(match[1]), name + ' → ' + match[1])
    }
    for (const tool of manifest.tools) assert(page.includes('`' + tool.id + '`'), name + ' → ' + tool.id)
    assert(page.includes('`>=' + manifest.protocol + '`'), name)
    assert(page.includes(manifest.engines.vulcanSkills), name)
    assert(page.includes(pkg.name), name)
    assert(page.includes('/' + manifest.registration.name), name)
  }
})

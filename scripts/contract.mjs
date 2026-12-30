import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import pkg from '../package.json' with { type: 'json' }
import lock from '../package-lock.json' with { type: 'json' }
import manifest from '../vulcan-skill.json' with { type: 'json' }
import targets from './targets.json' with { type: 'json' }
import languages from '../languages.json' with { type: 'json' }

export { pkg, manifest }
export const repository = 'OpenVulcan/vulcanskills-codekit'
export const packageNames = [pkg.name, '@openvulcan/' + pkg.name]
export const { ripgrepVersion } = targets
export const matrix = targets.targets.map(row => ({
  ...row,
  arch: row.target.split('-').at(-1),
  archive: 'ripgrep-' + ripgrepVersion + '-' + (row.rgTarget ?? row.rust)
    + (row.target.startsWith('windows-') ? '.zip' : '.tar.gz'),
}))
export const digest = bytes => createHash('sha256').update(bytes).digest('hex')
export const json = value => JSON.stringify(value, null, 2) + '\n'
const cargo = readFileSync(new URL('../codekit-ffi/Cargo.toml', import.meta.url), 'utf8')
export const ffiVersion = /^version = "([0-9]+\.[0-9]+\.[0-9]+)"$/m.exec(cargo)?.[1]

// Registry metadata is a projection, never an independently maintained compatibility declaration.
// npm 元数据从清单提取，避免维护第二份兼容规则。
export function compatibility({ id, format, manifestVersion, protocol, engines, driver, requires, platforms }) {
  return { id, format, manifestVersion, protocol, engines, driver, requires, platforms }
}

export function npmReadme(text) {
  const origin = pkg.repository.url.replace(/^git\+/, '').replace(/\.git$/, '')
  const raw = origin.replace('github.com', 'raw.githubusercontent.com')
  return text.replace(/\]\((?!https:)([^)]+)\)/g, '](' + origin + '/blob/main/$1)')
    .replace('src="assets/', 'src="' + raw + '/main/assets/')
}

export function checkSources() {
  assert(ffiVersion, 'Missing FFI version')
  const lock = readFileSync(new URL('../codekit-ffi/Cargo.lock', import.meta.url), 'utf8')
  assert.equal(/name = "vulcan-codekit-ffi"\s+version = "([^"]+)"/.exec(lock)?.[1], ffiVersion)
  assert.equal(manifest.version, pkg.version)
  assert.equal(manifest.description, pkg.description)
  assert.equal(manifest.format, 'openvulcan.native')
  assert.equal(manifest.driver, 'codekit-v1')
  assert.equal(manifest.registration.guide, 'SKILL.md')
  assert.match(manifest.manifestVersion, /^\d+\.\d+\.\d+$/)
  assert(['auto', 'always', 'manual'].includes(manifest.registration.guideMode))
  assert(['explicit', 'implicit'].includes(manifest.registration.invocation))
  assert(manifest.requires.includes('workspace'))
  assert(manifest.requires.includes('guarded-patch'))
  assert(manifest.requires.includes('search'))
  assert(Number.isSafeInteger(manifest.protocol) && manifest.protocol > 0)
  assert.match(manifest.engines.vulcanSkills, /^>=(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/)
  assert.equal(new Set(manifest.platforms).size, manifest.platforms.length)
  assert.deepEqual(matrix.map(row => row.target).sort(), [...manifest.platforms].sort())
  for (const { target, rust, archive, sha256 } of matrix) {
    assert.match(target, /^[a-z]+-(arm64|x64)$/)
    assert.match(rust, /^[a-z0-9_-]+$/)
    assert.match(archive, /^ripgrep-\d+\.\d+\.\d+-[\w-]+\.(zip|tar\.gz)$/)
    assert.match(sha256, /^[a-f0-9]{64}$/)
  }
  const rules = new Set(readdirSync(new URL('../rules/', import.meta.url)))
  for (const name of [...Object.values(languages.extensions), ...languages.languages]) assert(rules.has(name), name)
  assert.equal(new Set(manifest.tools.map(tool => tool.id)).size, manifest.tools.length)
  for (const { id, parameters, invocation } of manifest.tools) {
    assert(invocation === undefined || ['explicit', 'implicit'].includes(invocation))
    assert((manifest.registration.prefix + id).length <= 64)
    assert.match(id, /^[a-z][a-z0-9_]*$/)
    assert.equal(parameters.type, 'object')
    assert.equal(parameters.additionalProperties, false)
    for (const key of parameters.required) assert(Object.hasOwn(parameters.properties, key), key)
  }
}

// Hash the payload inputs, excluding release metadata, runner labels and checkout line endings.
// 原生资源由源码、目标和依赖确定，忽略技能版本、运行器标签和检出时的换行差异。
export function nativeInputs(root = path.resolve(import.meta.dirname, '..'), packages = lock.packages) {
  const files = {}
  const hashFile = name => digest(readFileSync(path.join(root, name), 'utf8').replaceAll('\r\n', '\n'))
  function collect(relative) {
    const dir = path.join(root, relative)
    const entries = readdirSync(dir, { withFileTypes: true })
    for (const entry of entries.sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0)) {
      const name = relative + '/' + entry.name
      if (name === 'codekit-ffi/target' || name === 'codekit-ffi/deny.toml' || entry.name === '.DS_Store') continue
      if (entry.isDirectory()) collect(name)
      else if (!entry.name.endsWith('.md')) files[name] = hashFile(name)
    }
  }
  collect('codekit-ffi')
  files.prepare = hashFile('scripts/prepare-target.mjs')
  const targets = matrix.map(({ target, rust, archive, sha256 }) => {
    const binding = target.replace(/^windows-/, 'win32-').replace(/^macos-/, 'darwin-')
    return { target, rust, archive, sha256, binding: packages['node_modules/@koromix/koffi-' + binding].integrity }
  })
  return digest(json({ files, targets, koffi: packages['node_modules/koffi'].integrity }))
}

export function resourceIndex(records, inputs = nativeInputs()) {
  assert.equal(records.length, manifest.platforms.length, 'Incomplete build matrix')
  const platforms = {}
  for (const { target, sha256, ffiVersion: version, inputs: built } of records) {
    assert(manifest.platforms.includes(target) && !Object.hasOwn(platforms, target), 'Unexpected or duplicate target')
    assert.equal(version, ffiVersion, 'Mixed FFI versions')
    assert.equal(built, inputs, 'Native inputs changed. Build the FFI on main and run npm run ffi:pull -- <run-id>.')
    assert.match(sha256, /^[0-9a-f]{64}$/)
    platforms[target] = sha256
  }
  return { ffiVersion, platforms }
}

export function lockedIndex(lock) {
  const { inputs, ffiVersion, platforms } = lock
  return resourceIndex(Object.entries(platforms).map(([target, sha256]) => ({ target, sha256, ffiVersion, inputs })))
}

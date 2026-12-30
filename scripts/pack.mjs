import assert from 'node:assert/strict'
import { execSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { checkSources, compatibility, digest, json, lockedIndex, manifest, npmReadme, packageNames, pkg } from './contract.mjs'

checkSources()
const { scripts, devDependencies, private: sourceOnly, ...metadata } = pkg
assert.equal(sourceOnly, true, 'Only publish the assembled package')
const vulcanSkills = compatibility(manifest)
const index = lockedIndex(JSON.parse(readFileSync('native.lock.json', 'utf8')))
mkdirSync('.temp', { recursive: true })
const stage = mkdtempSync(path.resolve('.temp/npm-'))
try {
  const copy = file => cpSync(file, path.join(stage, file), { recursive: true })
  for (const file of ['src', 'assets', 'rules', 'docs', 'vulcan-skill.json', 'languages.json', 'SKILL.md',
    'LICENSE', 'THIRD_PARTY_NOTICES.md', 'THIRD_PARTY_LICENSES.md']) copy(file)
  // Keep a single root README so npm always selects the English homepage.
  // npm 可能选中任意语言的 README，包根目录只保留英文首页。
  const translations = readdirSync('.').filter(file => /^README\.[\w-]+\.md$/.test(file))
  const readmes = path.join(stage, 'docs/readme')
  mkdirSync(readmes, { recursive: true })
  for (const file of ['README.md', ...translations]) {
    const directory = file === 'README.md' ? stage : readmes
    writeFileSync(path.join(directory, file), npmReadme(readFileSync(file, 'utf8')))
  }
  mkdirSync(path.join(stage, 'native'))
  for (const target of manifest.platforms) {
    const file = 'native/' + target + '.tgz'
    assert(existsSync(file), 'Missing ' + file + '. Run npm run ffi:restore or pull the matching FFI build.')
    copy(file)
    assert.equal(digest(readFileSync(path.join(stage, file))), index.platforms[target],
      target + ' does not match native.lock.json. Run npm run ffi:restore.')
  }
  writeFileSync(path.join(stage, 'native/index.json'), json(index))
  for (const name of packageNames) {
    writeFileSync(path.join(stage, 'package.json'), json({ ...metadata, name, vulcanSkills }))
    const [packed] = JSON.parse(execSync('npm pack --json --ignore-scripts', { cwd: stage, encoding: 'utf8' }))
    assert.equal(packed.name, name)
    assert.equal(packed.version, pkg.version)
    const names = new Set(packed.files.map(item => item.path))
    assert.deepEqual([...names].filter(file => /^readme(?:\.[^/]+)?$/i.test(file)), ['README.md'])
    for (const file of ['assets/skill.png', 'native/index.json', 'vulcan-skill.json', 'SKILL.md', 'src/worker.mjs', 'src/platform.mjs',
      'src/search.mjs', 'src/source.mjs', 'src/patch.mjs', 'languages.json', ...manifest.platforms.map(key => 'native/' + key + '.tgz'),
      ...translations.map(file => 'docs/readme/' + file)]) {
      assert(names.has(file), 'Missing npm resource: ' + file)
    }
    assert(![...names].some(file => /(^|\/)(node_modules|target|codekit-ffi|scripts)\//.test(file)))
    // Mirror the VulcanSkills package budget for both the archive and its outer tree.
    // 与宿主归档和外层解包上限保持一致。
    const maxBytes = 192 * 1024 * 1024
    assert(Math.max(packed.size, packed.unpackedSize) <= maxBytes, 'Package exceeds the host extraction budget')
    const archive = path.join(stage, packed.filename)
    const integrity = 'sha512-' + createHash('sha512').update(readFileSync(archive)).digest('base64')
    assert.equal(integrity, packed.integrity)
    mkdirSync('dist', { recursive: true })
    copyFileSync(archive, path.join('dist', packed.filename))
    writeFileSync('dist/' + manifest.id + (name === pkg.name ? '' : '.compat') + '.json', json({
      id: manifest.id, name, version: pkg.version, file: packed.filename, integrity, vulcanSkills,
    }))
    console.log(packed.filename, integrity)
  }
} finally {
  rmSync(stage, { recursive: true, force: true })
}

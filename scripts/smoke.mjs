import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { platform } from '../src/platform.mjs'
import { compatibility, digest, manifest, packageNames, pkg, ripgrepVersion } from './contract.mjs'

// Exercise the exact final archive on the matching runner. Only CI-produced files enter this check.
// 在对应平台检查最终归档，仅用于本次工作流自己生成的文件。
for (const name of packageNames) smoke(name)

function smoke(name) {
  const pin = JSON.parse(readFileSync('dist/' + manifest.id + (name === pkg.name ? '' : '.compat') + '.json', 'utf8'))
  assert.equal(pin.name, name)
  assert.equal(pin.version, pkg.version)
  assert.deepEqual(pin.vulcanSkills, compatibility(manifest))
  assert.match(pin.file, /^[a-z0-9_.-]+\.tgz$/)
  const archive = path.resolve('dist', pin.file)
  assert.equal('sha512-' + createHash('sha512').update(readFileSync(archive)).digest('base64'), pin.integrity)
  mkdirSync('.temp', { recursive: true })
  const stage = mkdtempSync(path.resolve('.temp/smoke-'))
  try {
    execFileSync('tar', ['-xzf', archive, '-C', stage])
    const root = path.join(stage, 'package')
    const json = file => JSON.parse(readFileSync(path.join(root, file), 'utf8'))
    assert.equal(json('package.json').name, name)
    assert.deepEqual(json('package.json').vulcanSkills, pin.vulcanSkills)
    assert.deepEqual(json('vulcan-skill.json'), manifest)
    const index = json('native/index.json')
    assert(manifest.platforms.includes(platform), 'Unexpected runner architecture')
    assert.equal(process.argv[2] ?? platform, platform, 'Incorrect target for native check')
    const payload = path.join(root, 'native', platform + '.tgz')
    assert.equal(digest(readFileSync(payload)), index.platforms[platform])
    const native = path.join(root, 'native', platform)
    mkdirSync(native)
    execFileSync('tar', ['-xzf', payload, '-C', native, '--strip-components', '1'])
    const info = json('native/' + platform + '/native.json')
    assert.equal(info.ffiVersion, index.ffiVersion)
    assert.equal(info.target, platform)
    const rg = path.join(native, info.ripgrep)
    assert.equal(digest(readFileSync(rg)), info.rgHash)
    assert.equal(info.ripgrepVersion, ripgrepVersion)
    assert.equal(execFileSync(rg, ['--version'], { encoding: 'utf8' }).split(' ')[1], ripgrepVersion)
    execFileSync(rg, ['--pcre2-version'])
    const cwd = path.join(stage, 'workspace')
    mkdirSync(cwd)
    writeFileSync(path.join(cwd, 'sample.js'), 'function sample() { return true }\n')
    function call(action, args) {
      const result = JSON.parse(execFileSync(process.execPath, [path.join(root, 'src/worker.mjs')],
        { cwd, input: JSON.stringify({ action, args }), encoding: 'utf8' }))
      assert(!result.error, result.error)
      return result.value
    }
    assert(call('repo_map', {}).totals)
    const node = call('ast_detail', { path: 'sample.js' }).nodes.find(item => item.preview.includes('sample'))
    assert(node)
    assert.match(call('node_source', { path: 'sample.js', node: node.node }).source, /return true/)
    const search = { rg_pattern: '(?<=return )true', regex_engine: 'pcre2' }
    const hits = execFileSync(rg, call('rg', search), { cwd })
    const result = JSON.parse(execFileSync(process.execPath, [path.join(root, 'src/worker.mjs'), 'rg', '0'],
      { cwd, input: hits, encoding: 'utf8' }))
    assert(!result.error, result.error)
    assert(result.value.items.some(hit => hit.path === 'sample.js' && hit.owner?.node === node.node))
    console.log(platform, name, pkg.version, 'FFI', info.ffiVersion, 'ripgrep', ripgrepVersion, 'PCRE2 + AST OK')
  } finally {
    rmSync(stage, { recursive: true, force: true })
  }
}

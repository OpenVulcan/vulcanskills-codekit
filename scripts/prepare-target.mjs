import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { chmodSync, copyFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { platform } from '../src/platform.mjs'
import { checkSources, digest, ffiVersion, json, matrix, nativeInputs, ripgrepVersion } from './contract.mjs'

checkSources()
const row = matrix.find(item => item.target === platform)
assert(row && (!process.argv[2] || process.argv[2] === platform), 'Use the native runner for this target')
const { rust, archive, sha256 } = row
const file = { win32: 'vulcan_codekit_ffi.dll', darwin: 'libvulcan_codekit_ffi.dylib', linux: 'libvulcan_codekit_ffi.so' }[process.platform]
const library = path.resolve(process.env.CARGO_TARGET_DIR ?? 'codekit-ffi/target', rust, 'release', file)
const ripgrep = process.platform === 'win32' ? 'rg.exe' : 'rg'
const binding = '@koromix/koffi-' + process.platform + '-' + process.arch
// Git Bash ships GNU tar, which cannot read the upstream Windows ZIP.
// Windows 的上游包为 ZIP，显式使用系统 bsdtar，避免选中 Git Bash 的 GNU tar。
const tar = process.platform === 'win32' ? path.join(process.env.SystemRoot, 'System32', 'tar.exe') : 'tar'
const source = 'https://github.com/BurntSushi/ripgrep/releases/download/' + ripgrepVersion + '/' + archive
const response = await fetch(source, { signal: AbortSignal.timeout(120_000) })
assert(response.ok, 'ripgrep download failed: ' + response.status)
const bytes = Buffer.from(await response.arrayBuffer())
assert.equal(digest(bytes), sha256, 'Unexpected ripgrep archive')

mkdirSync('.temp', { recursive: true })
const stage = mkdtempSync(path.resolve('.temp/target-'))
const payload = path.join(stage, 'payload')
const put = (name, data) => writeFileSync(path.join(payload, name), data)
try {
  mkdirSync(path.join(payload, 'bindings/koffi/src/koffi/src'), { recursive: true })
  writeFileSync(path.join(stage, archive), bytes)
  const extract = name => execFileSync(tar, ['-xOf', archive, archive.replace(/\.(zip|tar\.gz)$/, '') + '/' + name],
    { cwd: stage, maxBuffer: 32 * 1024 * 1024 })
  const rg = extract(ripgrep)
  put(ripgrep, rg)
  chmodSync(path.join(payload, ripgrep), 0o755)
  for (const name of ['COPYING', 'LICENSE-MIT', 'UNLICENSE']) put('ripgrep-' + name, extract(name))

  // The binding must resolve inside this payload, even if another Koffi exists in the host.
  // 强制使用本平台包内的绑定，不从宿主目录解析其他版本。
  put('bindings/koffi/src/koffi/src/static.js',
    "import native from '../../../../" + binding + "/index.js'\nexport function loadStatic() { return native }\n")
  put('bindings/koffi/src/koffi/index.mjs', readFileSync('node_modules/koffi/src/koffi/index.js'))
  put('bindings/koffi/LICENSE.txt', readFileSync('node_modules/koffi/LICENSE.txt'))
  cpSync(path.join('node_modules', binding), path.join(payload, 'bindings', binding), { recursive: true })
  copyFileSync(library, path.join(payload, file))
  put('native.json', json({ target: platform, file, ffiVersion, sha256: digest(readFileSync(library)), ripgrep, ripgrepVersion, rgHash: digest(rg) }))
  mkdirSync('native', { recursive: true })
  const output = path.resolve('native', platform + '.tgz')
  execFileSync(tar, ['-czf', output, '-C', stage, 'payload'], { env: { ...process.env, COPYFILE_DISABLE: '1' } })
  writeFileSync('native/' + platform + '.json', json({
    target: platform, ffiVersion, inputs: nativeInputs(), source: process.env.GITHUB_SHA, sha256: digest(readFileSync(output)),
  }))
} finally {
  rmSync(stage, { recursive: true, force: true })
}

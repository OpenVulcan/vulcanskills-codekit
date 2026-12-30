import assert from 'node:assert/strict'
import { execFileSync, execSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { checkSources, digest, json, lockedIndex, manifest, nativeInputs, repository, resourceIndex } from './contract.mjs'

const read = file => JSON.parse(readFileSync(file, 'utf8'))
const lockFile = 'native.lock.json'

export function verifiedSource(run) {
  assert(run.path === '.github/workflows/codekit.yml' && run.head_repository?.full_name === repository &&
    run.event === 'workflow_dispatch' && run.head_branch === 'main' && run.conclusion === 'success' &&
    /^[a-f0-9]{40}$/.test(run.head_sha), 'Expected a successful manual CodeKit FFI run on main.')
  return run.head_sha
}

export function collect(directory, source, stage) {
  const inputs = nativeInputs()
  const records = manifest.platforms.map(target => {
    const base = path.join(directory, 'ffi-' + target, target)
    const record = read(base + '.json')
    assert.equal(record.target, target)
    assert.equal(record.source, source, 'Mixed build commits')
    const data = readFileSync(base + '.tgz')
    assert.equal(record.sha256, digest(data), target + ' archive mismatch')
    writeFileSync(path.join(stage, target + '.tgz'), data)
    return record
  })
  return { inputs, ...resourceIndex(records, inputs) }
}

function pull(id, directory, stage) {
  assert(/^[1-9]\d*$/.test(id), 'Expected a GitHub Actions run ID.')
  const run = JSON.parse(execFileSync('gh', ['api', 'repos/' + repository + '/actions/runs/' + id], { encoding: 'utf8' }))
  const source = verifiedSource(run)
  execFileSync('gh', ['run', 'download', id, '--repo', repository, '--dir', directory, '--pattern', 'ffi-*'], { stdio: 'inherit' })
  return collect(directory, source, stage)
}

function restore(file, directory, stage) {
  const index = lockedIndex(read(lockFile))
  if (!file) {
    const [entry] = JSON.parse(execSync('npm pack vulcanskills-codekit@latest --ignore-scripts --json',
      { cwd: directory, encoding: 'utf8' }))
    file = path.join(directory, entry.filename)
  }
  for (const [target, expected] of Object.entries(index.platforms)) {
    const name = target + '.tgz'
    const data = execFileSync('tar', ['-xOf', path.resolve(file), 'package/native/' + name], { maxBuffer: 32 * 1024 * 1024 })
    assert.equal(digest(data), expected, target + ' does not match native.lock.json')
    writeFileSync(path.join(stage, name), data)
  }
}

function install(action, arg) {
  assert(['pull', 'restore'].includes(action), 'Use ffi:pull or ffi:restore.')
  checkSources()
  mkdirSync('.temp', { recursive: true })
  const directory = mkdtempSync(path.resolve('.temp/download-'))
  const stage = path.join(directory, 'native')
  mkdirSync(stage)
  try {
    const lock = action === 'pull' ? pull(arg, directory, stage) : restore(arg, directory, stage)
    if (lock) writeFileSync(path.join(directory, lockFile), json(lock))
    // Verify every target before replacing the cache. Keep any previous local build intact.
    // 六个平台全部验证后再切换缓存，保留旧的本地构建。
    const backup = existsSync('native') && mkdtempSync(path.resolve('.temp/previous-'))
    if (backup) renameSync('native', path.join(backup, 'native'))
    try {
      renameSync(stage, 'native')
      if (lock) renameSync(path.join(directory, lockFile), lockFile)
    } catch (error) {
      if (existsSync('native')) renameSync('native', stage)
      if (backup) renameSync(path.join(backup, 'native'), 'native')
      throw error
    }
    console.log('Verified', manifest.platforms.length, 'platforms.', lock ? 'Review and commit native.lock.json.' : 'Lock unchanged.')
    if (backup) console.log('Previous cache:', backup)
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) install(process.argv[2], process.argv[3])

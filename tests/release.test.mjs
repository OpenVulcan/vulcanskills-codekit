import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { digest, ffiVersion, json, lockedIndex, matrix, nativeInputs, repository } from '../scripts/contract.mjs'
import { collect, verifiedSource } from '../scripts/native.mjs'
import { request, route } from '../scripts/release.mjs'

const dispatch = {
  GITHUB_EVENT_NAME: 'workflow_dispatch', GITHUB_REPOSITORY: repository, GITHUB_REF: 'refs/heads/main',
}

test('only a main dispatch with changed native inputs schedules builds', () => {
  const local = { ...dispatch, LOCAL_MACOS: 'true' }
  assert.deepEqual(request(local, 'same', 'same'), { build: false, local: false })
  assert.deepEqual(request(dispatch, 'new', 'old'), { build: true, local: false })
  assert.deepEqual(request(local, 'new', 'old'), { build: true, local: true })
  for (const event of ['push', 'pull_request', 'pull_request_target', 'schedule']) {
    assert.throws(() => request({ ...local, GITHUB_EVENT_NAME: event }, 'new', 'old'))
  }
  for (const ref of ['refs/tags/v0.1.0', 'refs/heads/fork']) {
    assert.throws(() => request({ ...local, GITHUB_REF: ref }, 'new', 'old'))
  }
  assert.throws(() => request({ ...local, GITHUB_REPOSITORY: 'fork/repo' }, 'new', 'old'))
})

test('imports only successful FFI artifacts from the official workflow', () => {
  const run = { path: '.github/workflows/codekit.yml', head_repository: { full_name: repository },
    event: 'workflow_dispatch', head_branch: 'main', head_sha: 'a'.repeat(40), conclusion: 'success' }
  assert.equal(verifiedSource(run), run.head_sha)
  for (const change of [{ head_repository: null }, { head_branch: 'other' }, { head_sha: 'bad' },
    { event: 'pull_request' }, { conclusion: 'failure' }, { path: 'other.yml' }]) {
    assert.throws(() => verifiedSource({ ...run, ...change }))
  }
})

test('only complete, unchanged artifacts from one commit can replace the native lock', t => {
  const dir = mkdtempSync(path.join(tmpdir(), 'codekit-pull-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const stage = path.join(dir, 'stage')
  mkdirSync(stage)
  const inputs = nativeInputs()
  const source = 'b'.repeat(40)
  const base = target => path.join(dir, 'ffi-' + target, target)
  const update = (target, change = {}) => writeFileSync(base(target) + '.json',
    json({ target, inputs, source, ffiVersion, sha256: digest(target), ...change }))
  for (const { target } of matrix) {
    mkdirSync(path.dirname(base(target)))
    writeFileSync(base(target) + '.tgz', target)
    update(target)
  }
  const check = () => collect(dir, source, stage)
  const lock = check()
  assert.equal(lockedIndex(lock).ffiVersion, ffiVersion)
  assert.throws(() => lockedIndex({ ...lock, inputs: 'different' }))
  assert.throws(() => collect(dir, 'c'.repeat(40), stage))
  const { target } = matrix.at(-1)
  update(target, { inputs: 'different' })
  assert.throws(check)
  update(target)
  writeFileSync(base(target) + '.tgz', 'modified')
  assert.throws(check)
  rmSync(base(target) + '.tgz')
  assert.throws(check)
})

test('Mac build pools are architecture specific and never override hosted builds', () => {
  const label = 'codekit-vulcan-macos-arm64'
  const labels = new Set([label, 'codekit-vulcan-linux-x64'])
  for (const row of matrix) {
    const choose = (local, pools) => route([row], local, pools)[0].runner
    assert.equal(choose(false, labels), row.runner)
    assert.equal(choose(true, new Set()), row.runner)
    assert.equal(choose(true, labels), row.target === 'macos-arm64' ? label : row.runner)
  }
})

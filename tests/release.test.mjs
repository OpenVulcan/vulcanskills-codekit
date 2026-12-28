import assert from 'node:assert/strict'
import { test } from 'node:test'
import { matrix } from '../scripts/contract.mjs'
import { request, route } from '../scripts/release.mjs'

const dispatch = {
  GITHUB_EVENT_NAME: 'workflow_dispatch', GITHUB_REPOSITORY: 'OpenVulcan/vulcanskills-codekit',
  GITHUB_REF: 'refs/heads/main', PUBLISH: 'true',
}

test('source choice never enables publishing or Mac runners', () => {
  for (const source of ['main', 'v0.1.0']) {
    const env = { ...dispatch, SOURCE: source }
    assert.deepEqual(request(env), { source, publish: true, local: true })
    assert.deepEqual(request({ ...env, PUBLISH: 'false' }), { source, publish: false, local: false })
    assert.deepEqual(request({ ...env, HOSTED_MACOS: 'true' }), { source, publish: true, local: false })
  }
  for (const event of ['push', 'pull_request', 'pull_request_target', 'schedule']) {
    assert.equal(request({ GITHUB_EVENT_NAME: event, SOURCE: 'v0.1.0' }).local, false)
    assert.throws(() => request({ ...dispatch, GITHUB_EVENT_NAME: event }))
  }
  for (const ref of ['refs/tags/v0.1.0', 'refs/heads/fork']) {
    assert.throws(() => request({ ...dispatch, GITHUB_REF: ref }))
  }
  assert.throws(() => request({ ...dispatch, GITHUB_REPOSITORY: 'fork/repo' }))
  for (const source of ['v01.2.3', 'v1.0.3\ninvalid', '--tags', '../main', 'HEAD', 'refs/tags/v1.0.0']) {
    assert.throws(() => request({ ...dispatch, SOURCE: source }))
  }
})

test('Mac release pools are architecture specific and never override hosted builds', () => {
  const label = 'codekit-vulcan-macos-arm64'
  const labels = new Set([label, 'codekit-vulcan-linux-x64'])
  for (const row of matrix) {
    const choose = (local, pools) => route([row], local, pools)[0].runner
    assert.equal(choose(false, labels), row.runner)
    assert.equal(choose(true, new Set()), row.runner)
    assert.equal(choose(true, labels), row.target === 'macos-arm64' ? label : row.runner)
  }
})

import { appendFileSync, readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { matrix, nativeInputs, repository } from './contract.mjs'

export function request(env, inputs, locked) {
  if (env.GITHUB_EVENT_NAME !== 'workflow_dispatch' || env.GITHUB_REPOSITORY !== repository ||
    env.GITHUB_REF !== 'refs/heads/main') throw new Error('Dispatch the FFI build from main.')
  const build = inputs !== locked
  return { build, local: build && env.LOCAL_MACOS === 'true' }
}

export function route(rows, local, online) {
  return rows.map(({ target, runner, arch, rust }) => {
    const label = 'codekit-vulcan-' + target
    const useMac = local && ['macos-arm64', 'macos-x64'].includes(target) && online.has(label)
    return { target, arch, rust, runner: useMac ? label : runner }
  })
}

async function pools(env) {
  if (!env.RUNNER_STATUS_TOKEN) return new Set((env.MACOS_LABELS || '').split(','))
  try {
    const response = await fetch('https://api.github.com/repos/' + repository + '/actions/runners?per_page=100', {
      headers: { Authorization: 'Bearer ' + env.RUNNER_STATUS_TOKEN }, signal: AbortSignal.timeout(15000),
    })
    if (!response.ok) throw new Error()
    const { runners } = await response.json()
    return new Set(runners.filter(r => r.status === 'online').flatMap(r => r.labels.map(l => l.name)))
  } catch {
    console.log('::warning::Runner status unavailable. Using GitHub-hosted macOS.')
    return new Set()
  }
}

async function select(env) {
  const lock = JSON.parse(readFileSync('native.lock.json', 'utf8'))
  const { build, local } = request(env, nativeInputs(), lock.inputs)
  const rows = build ? route(matrix, local, local ? await pools(env) : new Set()) : []
  const output = { build, matrix: JSON.stringify({ include: rows }) }
  const notes = build
    ? ['FFI build for `' + env.GITHUB_SHA + '`', ...rows.map(row => row.target + ' → ' + row.runner)]
    : ['Native inputs match native.lock.json. Reuse the pinned archives locally.']
  for (const [k, v] of Object.entries(output)) appendFileSync(env.GITHUB_OUTPUT, k + '=' + v + '\n')
  appendFileSync(env.GITHUB_STEP_SUMMARY, notes.join('\n\n') + '\n')
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) await select(process.env)

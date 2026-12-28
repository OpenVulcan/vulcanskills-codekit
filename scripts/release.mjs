import { execFileSync } from 'node:child_process'
import { appendFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { matrix } from './contract.mjs'

const repository = 'OpenVulcan/vulcanskills-codekit'
const remote = 'https://github.com/' + repository + '.git'
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim()
const versionTag = /^v(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/

export function request(env) {
  const manual = env.GITHUB_EVENT_NAME === 'workflow_dispatch'
  const publish = env.PUBLISH === 'true'
  if (manual && env.GITHUB_REF !== 'refs/heads/main') throw new Error('Dispatch the workflow from main.')
  if (publish && !(manual && env.GITHUB_REPOSITORY === repository && env.GITHUB_REF === 'refs/heads/main')) {
    throw new Error('Only a manual dispatch on main can publish.')
  }
  const source = manual ? env.SOURCE || 'main' : 'main'
  if (source !== 'main' && !versionTag.test(source)) throw new Error('Expected main or vX.Y.Z.')
  return { source, publish, local: publish && env.HOSTED_MACOS !== 'true' }
}

// Routing comes from the control branch. A requested tag cannot supply runner labels.
// 运行器由控制分支决定，指定的历史标签不能提供运行器标签。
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
  const { source, publish, local } = request(env)
  let commit = env.GITHUB_SHA
  if (source !== 'main') {
    git('fetch', '--no-tags', '--depth=1', remote, 'refs/tags/' + source)
    commit = git('rev-parse', 'FETCH_HEAD^{commit}')
  }
  if (!/^[0-9a-f]{40}$/.test(commit)) throw new Error('Invalid source commit.')
  const pkg = JSON.parse(git('show', (env.GITHUB_EVENT_NAME === 'pull_request' ? 'HEAD' : commit) + ':package.json'))
  const tag = 'v' + pkg.version
  if (!versionTag.test(tag) || (source !== 'main' && tag !== source)) throw new Error('Source and version disagree.')
  const rows = route(matrix, local, local ? await pools(env) : new Set())
  const output = { commit, tag, matrix: JSON.stringify({ include: rows }) }
  const notes = ['Source `' + commit + '` · ' + tag + (publish ? ' · release' : ' · build only'),
    ...rows.filter(row => row.target.startsWith('macos-')).map(row => row.target + ' → ' + row.runner)]
  if (publish) {
    if (pkg.name !== 'vulcanskills-codekit') throw new Error('Unexpected npm package.')
    const ref = 'refs/tags/' + tag
    const refs = git('ls-remote', remote, ref, ref + '^{}')
    if (refs && refs.split('\n').at(-1).split('\t')[0] !== commit) throw new Error('Release tag points to another commit.')
    output.registered = true
    for (const name of [pkg.name, '@openvulcan/' + pkg.name]) {
      const response = await fetch('https://registry.npmjs.org/' + encodeURIComponent(name), { signal: AbortSignal.timeout(30000) })
      if (response.status === 404) {
        notes.push('First publication requires manual upload of the verified codekit-npm artifact. See docs/build.md.')
      } else {
        if (!response.ok) throw new Error('Unexpected registry status ' + response.status)
        const metadata = await response.json()
        if (metadata.name !== name || metadata.versions?.[pkg.version]) throw new Error('Unexpected package or version already published.')
      }
      output.registered &&= response.ok
    }
  }
  for (const [k, v] of Object.entries(output)) appendFileSync(env.GITHUB_OUTPUT, k + '=' + v + '\n')
  appendFileSync(env.GITHUB_STEP_SUMMARY, notes.join('\n\n') + '\n')
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) await select(process.env)

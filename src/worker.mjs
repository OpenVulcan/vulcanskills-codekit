import { createHash } from 'node:crypto'
import { lstatSync, readFileSync, realpathSync, statSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { platform } from './platform.mjs'
import { search, searchPlan } from './search.mjs'
import { preparePatch, verifyPatch } from './patch.mjs'

const root = realpathSync(process.cwd())
const directory = path.resolve(import.meta.dirname, '..')
const asset = file => path.join(directory, 'native', platform, file)
const config = { ...JSON.parse(readFileSync(path.join(directory, 'languages.json'), 'utf8')),
  ...JSON.parse(readFileSync(asset('native.json'), 'utf8')) }
if (config.target !== platform) throw new Error('CodeKit platform mismatch.')
const { default: koffi } = await import(pathToFileURL(asset('bindings/koffi/src/koffi/index.mjs')).href)
const sha = input => createHash('sha256').update(input).digest('hex')
class RequestError extends Error {}

function target(input, directory, allowLarge = false) {
  if (typeof input !== 'string' || !input || /[:\x00-\x1f]/.test(input) || path.isAbsolute(input)) {
    throw new RequestError('Provide a workspace-relative path.')
  }
  let current = root
  for (const part of input.split(/[\\/]/)) {
    if (!part || part === '.') continue
    if (part === '..') throw new RequestError('Parent paths are not allowed.')
    current = path.join(current, part)
    if (lstatSync(current).isSymbolicLink()) throw new RequestError('Linked paths are not supported.')
  }
  const resolved = realpathSync(current)
  const relative = path.relative(root, resolved)
  if (path.isAbsolute(relative) || relative.split(path.sep)[0] === '..') throw new RequestError('Path outside workspace.')
  const info = statSync(resolved)
  if (directory === 'either' ? !info.isDirectory() && !info.isFile() : directory ? !info.isDirectory() : !info.isFile()) {
    throw new RequestError('Unexpected path type.')
  }
  if (!directory && !allowLarge && info.size > sourceLimit) throw new RequestError('Source exceeds the 1 MiB inspection limit.')
  return resolved
}

function native() {
  const binary = asset(config.file)
  if (sha(readFileSync(binary)) !== config.sha256) throw new RequestError('CodeKit library checksum mismatch.')
  const lib = koffi.load(binary)
  // The ABI returns owned strings. Decode, then release even on malformed JSON.
  // ABI 返回的字符串归调用方所有，即使解析失败也要释放。
  function call(name, input) {
    const invoke = lib.func('vulcan_codekit_' + name, 'void *', input ? ['str'] : [])
    const release = lib.func('vulcan_codekit_' + (name === 'ast_grep_scan_json' ? 'ast_grep_' : '') + 'free_string', 'void', ['void *'])
    const ptr = input ? invoke(JSON.stringify(input)) : invoke()
    if (!ptr) throw new RequestError('CodeKit returned no data.')
    try {
      const data = JSON.parse(koffi.decode(ptr, 'char', -1))
      if (data.ok !== true) throw new RequestError('CodeKit scan failed.')
      return data
    } finally {
      release(ptr)
    }
  }
  const { capabilities, ffiVersion } = call('ffi_capabilities_json')
  if (ffiVersion !== config.ffiVersion) throw new RequestError('CodeKit FFI version mismatch.')
  if (!['repo-stats', 'ast-grep'].every(name => capabilities.some(c => c.name === name && c.protocol === '1'))) {
    throw new RequestError('Unsupported CodeKit protocol.')
  }
  return call
}

const sourceLimit = 1024 * 1024
const relative = file => path.relative(root, file).split(path.sep).join('/')
let engine
function scan(file, optional = false) {
  const ext = path.extname(file).slice(1).toLowerCase()
  if (!Object.hasOwn(config.extensions, ext) || statSync(file).size > sourceLimit) {
    if (optional) return { matches: [], nodes: [], skipped: 'unsupported_or_large' }
    throw new RequestError('Unsupported file type or source exceeds 1 MiB.')
  }
  const rulePath = path.join(directory, 'rules', config.extensions[ext])
  const bytes = readFileSync(file)
  const digest = sha(bytes)
  engine ??= native()
  const data = engine('ast_grep_scan_json', { rulePath, files: [file] })
  if (digest !== sha(readFileSync(file))) throw new RequestError('Source changed during scan.')
  if (data.diagnostics.length) {
    if (optional) return { matches: [], nodes: [], skipped: 'diagnostic' }
    throw new RequestError('CodeKit reported a diagnostic. Check the source and rule.')
  }
  const matches = data.matches.sort((a, b) => a.range.byteOffset.start - b.range.byteOffset.start ||
    b.range.byteOffset.end - a.range.byteOffset.end)
  const nodes = matches.map(m => ({
    node: sha(JSON.stringify([file, digest, m.ruleId, m.range.byteOffset])),
    kind: m.ruleId, start: m.range.start.line + 1, end: m.range.end.line + 1,
    preview: m.text.split('\n', 1)[0].trim().slice(0, 160),
  }))
  return { bytes, matches, nodes, digest }
}

function page(offset = 0) {
  if (!Number.isSafeInteger(offset) || offset < 0) throw new RequestError('Invalid offset.')
  const items = []
  let count = 0, size = 0, next
  return {
    add(row) {
      if (count++ < offset) return true
      size += Buffer.byteLength(JSON.stringify(row))
      if (items.length >= 80 || size > 160 * 1024) {
        next = offset + items.length
        return false
      }
      items.push(row)
      return true
    },
    result: () => ({ items, next }),
  }
}

function documentation(lines, start) {
  const parts = []
  let block = false
  for (let i = start - 2; i >= 0 && start - i <= 12; i--) {
    const line = lines[i].trim()
    if (!block && line.endsWith('*/')) block = true
    if (!block && !/^(?:\/\/|--|#\s)/.test(line)) break
    const text = line.replace(/^(?:\/\/+|--+|#|\/?\*+)\s*/, '').replace(/\s*\*\/$/, '')
    if (/[\p{L}\p{N}]/u.test(text) && !text.startsWith('@')) parts.unshift(text)
    if (block && line.startsWith('/*')) break
  }
  return parts.join(' ').slice(0, 200) || undefined
}

const kit = { config, asset, sha, target, relative, scan, RequestError, page, sourceLimit }
async function inspect({ action, args }) {
  if (['rg', 'ast_tree', 'markdown_menu'].includes(action)) return searchPlan(action, args, kit)
  if (action === 'patch') return preparePatch(args, kit)
  if (action === 'verify_patch') return verifyPatch(args, kit)
  if (action === 'repo_map') {
    const dir = target(args.path ?? '.', true)
    const data = native()('repo_stats_json', {
      root: dir, maxDepth: args.max_depth ?? 3, maxRenderedDirectories: 80, includeHidden: false, respectIgnore: !args.noignore,
    })
    return {
      totals: data.totals, languages: data.languages, inaccurate: data.inaccurate,
      diagnostics: data.diagnostics.length, renderLimit: data.renderLimit,
      directories: data.directories.map(({ path, totalFiles, code, collapsedDescendants }) =>
        ({ path, totalFiles, code, collapsedDescendants })),
    }
  }
  if (!['ast_detail', 'node_source'].includes(action)) throw new RequestError('Unknown CodeKit action.')
  if (action === 'node_source') {
    if (args.nodes && (args.path || args.node)) throw new RequestError('Choose nodes or a single path and node.')
    const scans = new Map()
    const nodes = (args.nodes ?? [args]).map(selection => {
      const file = target(selection.path, false)
      if (!scans.has(file)) scans.set(file, scan(file))
      const data = scans.get(file)
      const match = data.matches[data.nodes.findIndex(n => n.node === selection.node)]
      if (!match) throw new RequestError('Node missing or stale. Refresh ast_detail.')
      return { path: relative(file), node: selection.node, start: match.range.start.line + 1, end: match.range.end.line + 1, source: match.text }
    })
    return args.nodes ? { nodes } : nodes[0]
  }
  const paths = args.path.split(/\r?\n/)
  if (paths.length > 20) throw new RequestError('Select at most 20 files.')
  const files = new Set(paths.map(input => target(input, false)))
  const output = page(args.offset)
  outer: for (const file of files) {
    const data = scan(file)
    const lines = args.comment && data.bytes.toString().split(/\r?\n/)
    for (const row of data.nodes) {
      const comment = lines ? documentation(lines, row.start) : undefined
      if (!output.add({ path: relative(file), ...row, comment })) break outer
    }
  }
  const { items: nodes, next } = output.result()
  return { nodes, next }
}

try {
  const value = process.argv[2]
    ? await search(process.argv[2], Number(process.argv[3]), process.stdin, kit)
    : await inspect(JSON.parse(readFileSync(0, 'utf8')))
  console.log(JSON.stringify({ value }))
} catch (error) {
  console.log(JSON.stringify({ error: error instanceof RequestError ? error.message : 'Cannot inspect this path or load the CodeKit runtime.' }))
}

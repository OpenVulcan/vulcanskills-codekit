import { readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { StringDecoder } from 'node:string_decoder'

export function utf8Window(bytes, start, end) {
  while (start < end && (bytes[start] & 0xc0) === 0x80) start++
  while (end > start && end < bytes.length && (bytes[end] & 0xc0) === 0x80) end--
  return bytes.subarray(start, end)
}

// Use type filters, not positive globs that would override .gitignore.
// 使用类型过滤，避免正向 glob 意外覆盖 .gitignore。
function types(config, list, markdown) {
  if (markdown) return ['md', 'markdown', 'mdx']
  const entries = Object.entries(config.extensions)
  if (!list) return entries.filter(([, rule]) => config.languages.includes(rule)).map(([ext]) => ext)
  const result = new Set()
  for (const item of list.split(',')) {
    const key = item.trim().toLowerCase().replace(/^\./, '')
    if (!/^[a-z0-9+_-]+$/.test(key)) throw new Error('Invalid extension')
    const group = entries.filter(([, rule]) => rule === key + '.yml')
    if (group.length) for (const [ext] of group) result.add(ext)
    else result.add(key)
  }
  return [...result]
}

async function* records(stream, separator) {
  const decoder = new StringDecoder('utf8')
  let buffer = ''
  for await (const chunk of stream) {
    buffer += decoder.write(chunk)
    let end
    while ((end = buffer.indexOf(separator)) >= 0) {
      yield buffer.slice(0, end)
      buffer = buffer.slice(end + 1)
    }
    if (buffer.length > 16 * 1024 * 1024) throw new Error('Search record too large')
  }
  buffer += decoder.end()
  if (buffer) yield buffer
}

function* headings(file) {
  const lines = readFileSync(file, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/)
  let fence
  for (const [index, line] of lines.entries()) {
    const marker = /^\s*(`{3,}|~{3,})(.*)$/.exec(line)
    if (marker) {
      if (!fence) fence = marker[1]
      else if (marker[1][0] === fence[0] && marker[1].length >= fence.length && !marker[2].trim()) fence = undefined
      continue
    }
    if (fence) continue
    const match = /^\s*(#{1,3})\s+(.+?)\s*$/.exec(line)
    if (match) yield { line: index + 1, level: match[1].length, text: match[2].replace(/\s+#+$/, '').slice(0, 400) }
  }
}

export function searchPlan(action, args, kit) {
  const { config, asset, sha, target, RequestError } = kit
  const rg = asset(config.ripgrep)
  if (sha(readFileSync(rg)) !== config.rgHash) throw new RequestError('CodeKit ripgrep checksum mismatch.')
  const markdown = action === 'markdown_menu'
  const matching = action === 'rg'
  let extensions
  try { extensions = types(config, args.extensions, markdown) }
  catch { throw new RequestError('Invalid extension filter.') }
  const common = ['--no-config', '--no-require-git', '--sort', 'path', '--color', 'never', '--no-follow',
    ...extensions.flatMap(ext => ['--type-add', 'ov:*.' + ext]), '--type', 'ov']
  if (args.noignore) common.push('--no-ignore')
  else for (const name of config.ignored) common.push('--iglob', '!' + name + '/')
  if (markdown && !args.recursive) common.push('--max-depth', '1')
  const inputs = markdown ? (args.path ?? '.').split(/\r?\n/) : [args.dir ?? '.']
  const paths = inputs.map(input => {
    const dir = target(input, markdown ? 'either' : true)
    if (markdown && statSync(dir).isFile() && !extensions.includes(path.extname(dir).slice(1).toLowerCase())) {
      throw new RequestError('Expected a Markdown file or directory.')
    }
    return dir
  })
  const flags = matching
    ? ['--json', ...(args.regex_engine === 'pcre2' ? ['--pcre2'] : []), '-e', args.rg_pattern]
    : ['--files', '--null']
  return [...common, ...flags, '--', ...new Set(paths)]
}

export async function search(action, offset, stream, kit) {
  const { target, relative, scan, RequestError, page } = kit
  const markdown = action === 'markdown_menu'
  const matching = action === 'rg'
  const seen = new Set()
  const output = page(offset)
  function result() {
    const { items, next } = output.result()
    if (action !== 'ast_tree') return { items, next }
    const grouped = Object.groupBy(items, item => path.posix.dirname(item.path))
    return { directories: Object.entries(grouped).map(([dir, files]) => ({ dir, files })), next }
  }
  let last, symbols
  for await (const line of records(stream, matching ? '\n' : '\0')) {
    const row = matching ? JSON.parse(line) : undefined
    if (matching && row.type !== 'match') continue
    const raw = matching ? row.data.path.text : line
    if (!raw) throw new RequestError('Non-UTF-8 filename encountered.')
    const name = relative(raw)
    if (raw !== last) {
      const file = target(name, false, true)
      if (seen.has(file)) continue
      seen.add(file)
      last = raw
      if (markdown) {
        if (statSync(file).size > 8 * 1024 * 1024) throw new RequestError('Markdown file exceeds 8 MiB.')
        for (const heading of headings(file)) {
          if (!output.add({ path: name, ...heading })) return result()
        }
        continue
      }
      const info = scan(file, true)
      if (!matching) {
        const summary = info.nodes.slice(0, 8).map(n => ({ line: n.start, kind: n.kind, name: n.preview.slice(0, 100) }))
        if (!output.add({ path: name, symbols: summary, total: info.nodes.length, skipped: info.skipped })) return result()
        continue
      }
      symbols = info.nodes.map((node, i) => ({ node, ...info.matches[i].range.byteOffset }))
        .sort((a, b) => a.end - a.start - (b.end - b.start))
    }
    if (!matching) continue
    const { line_number: number, lines, submatches } = row.data
    const bytes = lines.text !== undefined ? Buffer.from(lines.text) : Buffer.from(lines.bytes, 'base64')
    for (const sub of submatches) {
      const start = Math.max(0, sub.start - 140)
      const end = Math.min(bytes.length, sub.start + 360)
      const owner = symbols.find(n => n.start <= row.data.absolute_offset + sub.start && n.end >= row.data.absolute_offset + sub.end)
      if (!output.add({ path: name, line: number, startByte: sub.start, endByte: sub.end,
        excerpt: utf8Window(bytes, start, end).toString('utf8').replace(/\r?\n$/, ''),
        truncated: start > 0 || end < bytes.length, owner: owner?.node ?? null })) return result()
    }
  }
  return result()
}

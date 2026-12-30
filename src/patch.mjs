import { mkdtempSync, readFileSync, rmdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { isUtf8 } from 'node:buffer'

const functionKind = match => ['function', 'method'].includes(match.metadata?.symbol_kind)
const lf = text => text.replaceAll('\r\n', '\n')

// DSH applies ordered hunks against the original lines. Never rely on its
// whitespace-tolerant fallback to distinguish identical method bodies.
// DSH 按原文件顺序匹配补丁。相同方法体不能借助宽松空白匹配来定位。
function hunks(before, after, ranges, RequestError) {
  const original = '\n' + lf(before.toString()) + '\n'
  const lines = []
  let cursor = 0
  for (const { start, end, newStart, newEnd } of ranges) {
    const oldText = lf(before.subarray(start, end).toString())
    const newText = lf(after.subarray(newStart, newEnd).toString())
    const position = lf(before.subarray(0, start).toString()).length
    const tail = position + oldText.length + 1
    let anchor = position
    const context = []
    while (original.indexOf(original.slice(anchor, tail + 1), cursor) !== anchor) {
      if (context.length === 8 || anchor <= cursor) {
        throw new RequestError('Ambiguous patch lines. Use the native edit tool with more context.')
      }
      const previous = original.lastIndexOf('\n', anchor - 1)
      context.unshift(' ' + original.slice(previous + 1, anchor))
      anchor = previous
    }
    lines.push('@@', ...context)
    for (const line of oldText.split('\n')) lines.push('-' + line)
    for (const line of newText.split('\n')) lines.push('+' + line)
    cursor = tail
  }
  return lines
}

function checkNodes(data, expected, RequestError) {
  return expected.map(({ start, end, kind }) => {
    const index = data.matches.findIndex(m => m.range.byteOffset.start === start && m.range.byteOffset.end === end &&
      m.metadata?.symbol_kind === kind)
    if (index < 0) throw new RequestError('Replacement must be one complete function or method of the same kind.')
    if (data.matches[index].hasSyntaxError !== false) {
      throw new RequestError('Cannot verify a syntax-clean replacement. Check missing tokens and syntax errors.')
    }
    return { ...data.nodes[index], source: data.matches[index].text }
  })
}

function plan(file, edits, kit) {
  const { scan, relative, sha, RequestError, sourceLimit } = kit
  const { bytes, nodes, matches, digest } = scan(file)
  const name = relative(file)
  if (name.trim() !== name || name.includes('\\') || !isUtf8(bytes) || bytes.includes(0)) {
    throw new RequestError('Expected a regular UTF-8 source with a patch-safe path.')
  }
  const text = bytes.toString()
  const eol = text.includes('\r\n') ? '\r\n' : '\n'
  if (/[\r\n]/.test(text.replaceAll(eol, ''))) throw new RequestError('Mixed or unsupported line endings.')
  const changes = edits.map(edit => {
    const match = matches[nodes.findIndex(n => n.node === edit.node)]
    if (!match) throw new RequestError('Node missing or stale. Refresh ast_detail.')
    if (!functionKind(match)) throw new RequestError('Only functions and methods can be patched.')
    const { start, end } = match.range.byteOffset
    const replacement = lf(edit.replacement).replace(/\n$/, '').replaceAll('\n', eol)
    if (!replacement.trim() || !replacement.isWellFormed() || /[\0\r]/.test(lf(replacement)) ||
        bytes.subarray(start, end).toString() !== match.text || match.text === replacement) {
      throw new RequestError('Invalid or unchanged replacement.')
    }
    return { start, end, value: Buffer.from(replacement), kind: match.metadata.symbol_kind }
  }).sort((a, b) => a.start - b.start)

  const parts = [], expected = [], ranges = []
  let shift = 0, cursor = 0
  for (const { start, end, value, kind } of changes) {
    if (start < cursor) throw new RequestError('Duplicate or overlapping patch targets.')
    parts.push(bytes.subarray(cursor, start), value)
    cursor = end
    expected.push({ start: start + shift, end: start + shift + value.length, kind })
    const from = start === 0 ? 0 : bytes.lastIndexOf(10, start - 1) + 1
    const next = bytes.indexOf(10, end)
    const to = next < 0 ? bytes.length : next - eol.length + 1
    const prev = ranges.at(-1)
    if (!prev || from > prev.end) ranges.push({ start: from, newStart: from + shift })
    shift += value.length - (end - start)
    Object.assign(ranges.at(-1), { end: to, newEnd: to + shift })
  }
  parts.push(bytes.subarray(cursor))
  // Match DSH's ApplyHunks final-line convention for non-empty files.
  // 与宿主 ApplyHunks 对非空文件末行的处理保持一致。
  let after = Buffer.concat(parts)
  if (!after.toString().endsWith(eol)) after = Buffer.concat([after, Buffer.from(eol)])
  else if (after.toString().endsWith(eol + eol)) after = after.subarray(0, -eol.length)
  if (after.length > sourceLimit) throw new RequestError('Patched source exceeds 1 MiB.')

  // The FFI scans files only. Parse the proposal in private scratch space.
  // 原生接口只接受文件，在私有临时目录中解析候选内容。
  const dir = mkdtempSync(path.join(tmpdir(), 'ov-codekit-'))
  const temp = path.join(dir, 'candidate' + path.extname(file))
  try {
    writeFileSync(temp, after, { flag: 'wx', mode: 0o600 })
    checkNodes(scan(temp), expected, RequestError)
  } finally {
    rmSync(temp, { force: true })
    rmdirSync(dir)
  }
  return {
    lines: ['*** Update File: ./' + name, ...hunks(bytes, after, ranges, RequestError)],
    check: { path: name, before: digest, after: sha(after), expected },
  }
}

export function preparePatch(args, kit) {
  const { target, RequestError } = kit
  if (args.patches && ['node', 'path', 'replacement'].some(key => key in args)) {
    throw new RequestError('Choose either patches or one path, node and replacement.')
  }
  const groups = new Map()
  for (const edit of args.patches ?? [args]) {
    if (!edit.path || !edit.node || !edit.replacement) throw new RequestError('Missing path, node or replacement.')
    const file = target(edit.path, false)
    if (!groups.has(file)) groups.set(file, [])
    groups.get(file).push(edit)
  }
  const plans = Array.from(groups, ([file, edits]) => plan(file, edits, kit))
  const input = ['*** Begin Patch', ...plans.flatMap(p => p.lines), '*** End Patch'].join('\n')
  return { input, checks: plans.map(p => p.check) }
}

export function verifyPatch({ checks, before }, kit) {
  const { target, sha, scan, RequestError } = kit
  const files = checks.map(check => {
    const file = target(check.path, false)
    if (before) {
      if (sha(readFileSync(file)) !== check.before) throw new RequestError('Stale file before patch. Refresh ast_detail.')
      return
    }
    const data = scan(file)
    if (data.digest !== check.after) throw new RequestError('Post-write verification failed. Re-read affected files.')
    return { path: check.path, nodes: checkNodes(data, check.expected, RequestError) }
  })
  return before ? true : { files }
}

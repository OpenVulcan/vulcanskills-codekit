import { utf8Window } from './search.mjs'

// Reserve headroom for the host's envelope. Count serialized bytes, including
// escaped control characters. A continuation can also split one very large node.
// 按转义后的字节数分页，保留宿主封装空间，单个超大节点也可续读。
const pageBytes = 3 * 1024 * 1024

export function readSources(args, read, RequestError) {
  const selections = args.nodes ?? [args]
  const cursor = /^(\d+):(\d+)$/.exec(args.cursor ?? '0:0')
  if (!cursor || +cursor[1] >= selections.length) throw new RequestError('Invalid source cursor.')
  const nodes = []
  let size = 0, next
  for (let i = +cursor[1]; i < selections.length; i++) {
    const row = read(selections[i])
    const offset = i === +cursor[1] ? +cursor[2] : 0
    if (offset) {
      const bytes = Buffer.from(row.source)
      if (offset >= bytes.length || (bytes[offset] & 0xc0) === 0x80) throw new RequestError('Invalid byte offset.')
      row.source = bytes.subarray(offset).toString()
    }
    size += Buffer.byteLength(JSON.stringify(row)) + 1
    if (size > pageBytes) {
      if (nodes.length) {
        next = i + ':0'
        break
      }
      const bytes = Buffer.from(row.source)
      const chunk = utf8Window(bytes, 0, Math.min(bytes.length, Math.floor(pageBytes / 7)))
      row.source = chunk.toString()
      next = i + ':' + (offset + chunk.length)
    }
    if (offset || next) row.sourceOffset = offset
    nodes.push(row)
    if (next) break
  }
  const result = args.nodes ? { nodes } : nodes[0]
  if (next) result.next = next
  return result
}

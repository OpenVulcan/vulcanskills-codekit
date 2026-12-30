import test from 'node:test'
import assert from 'node:assert/strict'
import { utf8Window } from '../src/search.mjs'
import { readSources } from '../src/source.mjs'

test('UTF-8 excerpts exclude partial code points at both ends', () => {
  const bytes = Buffer.from('前😀内容😀后')
  assert.equal(utf8Window(bytes, 4, bytes.length - 4).toString(), '内容')
})

test('source pagination stays inside the host budget and preserves exact bytes', () => {
  const nodes = ['中😀'.repeat(120000), ...Array(4).fill('a'.repeat(900000)), '\x01😀\x02'.repeat(170000),
    '\x01'.repeat(900000) + '末'].map((source, node) => ({ node, source }))
  const output = nodes.map(() => '')
  let cursor
  do {
    const page = readSources({ nodes, cursor }, item => ({ ...item }), Error)
    assert(Buffer.byteLength(JSON.stringify({ value: page })) < 4 * 1024 * 1024)
    assert(page.nodes.length > 0)
    for (const row of page.nodes) {
      assert.equal(Buffer.byteLength(output[row.node]), row.sourceOffset ?? 0)
      output[row.node] += row.source
    }
    if (page.next) assert.notEqual(page.next, cursor)
    cursor = page.next
  } while (cursor)
  assert.deepEqual(output, nodes.map(n => n.source))
  assert.throws(() => readSources({ nodes, cursor: '0:1' }, item => ({ ...item }), Error))
})

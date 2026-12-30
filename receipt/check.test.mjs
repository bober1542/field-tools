import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { inspect } from './check.mjs'

const tx = JSON.parse(await readFile(new URL('./sample.json', import.meta.url), 'utf8'))
const order = { txid: tx.txid, script: tx.vout[1].scriptpubkey, sats: 2000 }

test('a single match reports the exact zero-based index', () => {
  const match = inspect(tx, order)
  assert.equal(match.state, 'in-block')
  assert.equal(match.outpoint, tx.txid + ':1')
  assert.equal(match.height, 169097)
  assert.equal(match.block, tx.status.block_hash)
})
test('index zero is a valid result too', () => {
  const first = { ...order, script: tx.vout[0].scriptpubkey, sats: 2500 }
  assert.equal(inspect(tx, first).outpoint, tx.txid + ':0')
})
test('a matching script and amount on different outputs fail', () => {
  const wrong = { ...order, script: tx.vout[0].scriptpubkey }
  assert.ok(tx.vout.some(o => o.scriptpubkey === wrong.script))
  assert.ok(tx.vout.some(o => o.value === wrong.sats))
  assert.deepEqual(inspect(tx, wrong), { state: 'no-match' })
})
test('a matching payment in the mempool remains pending', () => {
  const pending = { ...tx, status: { confirmed: false } }
  assert.deepEqual(inspect(pending, order), { state: 'pending', outpoint: tx.txid + ':1' })
})
test('a second matching output requires reconciliation', () => {
  const repeated = { ...tx, vout: [...tx.vout, tx.vout[1]] }
  assert.deepEqual(inspect(repeated, order), { state: 'ambiguous', indices: [1, 2] })
})
test('split amounts are not combined under a one-output policy', () => {
  const half = { ...tx.vout[1], value: 1000 }
  assert.equal(inspect({ ...tx, vout: [half, half] }, order).state, 'no-match')
})
test('a response for another transaction is rejected', () => {
  assert.throws(() => inspect({ ...tx, txid: 'ee'.repeat(32) }, order), /transaction ID/)
})
test('order amount must be a positive safe integer', () => {
  for (const sats of [0, -1, 0.00002, '2000', 2 ** 53, NaN, undefined]) {
    assert.throws(() => inspect(tx, { ...order, sats }), TypeError)
  }
})
test('invalid script data is rejected', () => {
  for (const script of [null, 'not hex', 'abc', '']) {
    assert.throws(() => inspect(tx, { ...order, script }), TypeError)
  }
})
test('an otherwise good match cannot conceal a broken response', () => {
  for (const bad of [null, {}, {value: '1', scriptpubkey: '51'}, {value: -1, scriptpubkey: ''}]) {
    assert.throws(() => inspect({ ...tx, vout: [tx.vout[1], bad] }, order), TypeError)
  }
})
test('empty arrays and non-boolean statuses fail closed', () => {
  assert.throws(() => inspect({ ...tx, vout: [] }, order), TypeError)
  assert.throws(() => inspect({ ...tx, status: { confirmed: 'false' } }, order), TypeError)
})
test('in-block requires a numeric height and full block hash', () => {
  for (const status of [{ confirmed: true }, { ...tx.status, block_height: '169097' },
                        { ...tx.status, block_hash: '00' }]) {
    assert.throws(() => inspect({ ...tx, status }, order), TypeError)
  }
})

// A read-only diagnostic for one expected Bitcoin output.
// The caller supplies the order record and chooses the network and data source.
const hex = s => typeof s === 'string' && /^(?:[0-9a-f]{2})+$/.test(s)
const id = s => hex(s) && s.length === 64
const sats = n => Number.isSafeInteger(n) && n >= 0

export function inspect(tx, expected) {
  if (!id(expected?.txid) || !hex(expected?.script) ||
      !sats(expected?.sats) || expected.sats === 0) {
    throw new TypeError('Expected a lowercase txid, script hex and positive integer sats')
  }
  if (!id(tx?.txid) || tx.txid !== expected.txid) {
    throw new Error('Unexpected transaction ID')
  }
  if (!Array.isArray(tx.vout) || tx.vout.length === 0 ||
      typeof tx.status?.confirmed !== 'boolean') {
    throw new TypeError('Incomplete explorer response')
  }
  const hits = []
  for (const [index, output] of tx.vout.entries()) {
    if (typeof output?.scriptpubkey !== 'string' ||
        (output.scriptpubkey !== '' && !hex(output.scriptpubkey)) ||
        !sats(output.value)) {
      throw new TypeError('Malformed output ' + index)
    }
    if (output.scriptpubkey === expected.script && output.value === expected.sats) {
      hits.push(index)
    }
  }
  if (!hits.length) return { state: 'no-match' }
  if (hits.length > 1) return { state: 'ambiguous', indices: hits }
  const outpoint = tx.txid + ':' + hits[0]
  if (!tx.status.confirmed) return { state: 'pending', outpoint }
  const { block_height: height, block_hash: block } = tx.status
  if (!sats(height) || !id(block)) throw new TypeError('Missing confirmation metadata')
  return { state: 'in-block', outpoint, height, block }
}

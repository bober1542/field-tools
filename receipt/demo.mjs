import { readFile } from 'node:fs/promises'
import { inspect } from './check.mjs'

// A historical Testnet4 example, never an address or payment instruction.
const expected = {
  txid: '1ae562e8eb6dae7dd0d73e3364d790f024a3bb869c991a5e4d5d5cc45098fe10',
  script: '00147464c0a07a1b587add63441050b8cd8222c8d794',
  sats: 2000
}

const args = process.argv.slice(2)
if (args.length > 1 || (args.length === 1 && args[0] !== '--live')) {
  throw new Error('Usage: node demo.mjs [--live]')
}
let tx
if (args[0] === '--live') {
  const url = 'https://blockstream.info/testnet4/api/tx/' + expected.txid
  const resp = await fetch(url, { signal: AbortSignal.timeout(15000), redirect: 'error' })
  if (!resp.ok) throw new Error('Esplora HTTP ' + resp.status)
  tx = await resp.json()
} else {
  tx = JSON.parse(await readFile(new URL('./sample.json', import.meta.url), 'utf8'))
}

const mistaken = { ...expected, script: '001438f1de5e2c7e61cc44637b910de91871172d8c5e' }
console.log('Mixed outputs:', inspect(tx, mistaken).state)
const result = inspect(tx, expected)
console.log('Same output:', result.state)
if (result.outpoint) console.log('Outpoint:', result.outpoint)
if (result.block) console.log('Block height:', result.height)

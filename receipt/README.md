# Did the right Bitcoin output pay this invoice?

*Testnet4 field note · 30 December 2026 · Tested with Node.js 22.22.2*

A checkout expects 2,000 satoshis. Its receiving script appears in a confirmed transaction. A 2,000-satoshi output appears there too. Can both checks pass when the invoice has no exact match?

Here's a [public Testnet4 transaction](https://blockstream.info/testnet4/tx/1ae562e8eb6dae7dd0d73e3364d790f024a3bb869c991a5e4d5d5cc45098fe10) where they can. For this exercise, imagine the checkout issued an invoice for **script A**. The invoice is fictional. The outputs are real test data.

| Output index | Destination script, shortened | Value in test satoshis |
| --- | --- | ---: |
| 0 | A · `001438f1…172d8c5e` | 2,500 |
| 1 | B · `00147464…22c8d794` | 2,000 |

Script A received 500 more than the expected amount. A checkout requiring **one exact output** needs a separate way to handle that overpayment. The amount on output 1 belongs to B.

## Reproduce the mistake

From this directory, run the example and its tests. Both commands work offline with a stock Node.js 22 installation.

```sh
node demo.mjs
node --test check.test.mjs
```

[The fixture](./sample.json) keeps only the transaction ID, outputs and block metadata used in this exercise. Two independent searches can pick different rows.

```js
// A false positive for the fictional invoice to A.
const foundScript = tx.vout.some(o => o.scriptpubkey === expected.script)
const foundAmount = tx.vout.some(o => o.value === expected.sats)
```

Put both conditions inside the same predicate. Preserve the output's [zero-based index](https://developer.bitcoin.org/devguide/transactions.html) so you can identify the exact output later.

```js
const hits = []
for (const [index, o] of tx.vout.entries()) {
  if (o.scriptpubkey === expected.script && o.value === expected.sats) {
    hits.push(index)
  }
}
```

The [full checker](./check.mjs) validates the response and returns a distinct state for multiple matches. [The demo](./demo.mjs) tries script A and then script B with the same 2,000-satoshi amount.

```text
Mixed outputs: no-match
Same output: in-block
Outpoint: 1ae562e8eb6dae7dd0d73e3364d790f024a3bb869c991a5e4d5d5cc45098fe10:1
Block height: 169097
```

The suffix `:1` identifies the second output. Repeating the lookup tomorrow should never cause the same output to be credited twice.

## Check the live example

The optional command below sends one read-only HTTPS request for the fixed, public Testnet4 transaction ID to Blockstream. It needs no wallet or credentials. Public explorers can log the requested ID and network metadata.

```sh
node demo.mjs --live
```

The [Esplora API](https://github.com/Blockstream/esplora/blob/master/API.md) expresses these values in satoshis. Compare integers directly. The saved response and live query produced the same output on the date above. [A second explorer](https://mempool.space/testnet4/tx/1ae562e8eb6dae7dd0d73e3364d790f024a3bb869c991a5e4d5d5cc45098fe10) showed the same two scripts, amounts and block.

## Decide what the result means

| Result | Next step for the caller |
| --- | --- |
| `no-match` | Review the destination, amount and any rules for split, underpaid or overpaid orders. |
| `ambiguous` | Keep all matching indices for reconciliation. |
| `pending` | The explorer reports the transaction as unconfirmed. Recheck it later. |
| `in-block` | Check the reported block against your trusted chain view and confirmation policy. |

This example reads an explorer's report. It cannot establish ownership, determine the sender's intent, or settle an invoice. In production, derive the expected script and amount from your own stored invoice. Select the correct network before fetching the transaction. Track each outpoint once per network, handle reorganizations, and keep the fulfillment decision separate from the lookup. See the [Bitcoin developer guide to payment processing](https://developer.bitcoin.org/devguide/payment_processing.html).

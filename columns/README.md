# One SKU, two price columns

A supplier might export a list price and a sale price under the same heading. Catalog Match used to select the first matching column. In [the deployed demo's previous code](https://github.com/bober1542/field-tools/blob/904f707f8e9f24095750412cfaaf42ee513a527f/match.js#L42-L47), that meant an increase could disappear from the review sheet. The files below are synthetic.

| File | SKU | Price (column 2) | Price (column 3) |
| --- | --- | ---: | ---: |
| [previous.csv](./previous.csv) | 007 | 25.00 | |
| [current.csv](./current.csv) | 007 | 25.00 | 32.00 |

### Reproduce the fix

Save the two CSV files as plain text, then open the [live demo](https://field-tools-catalog-match.charmingmite32.chatgpt.site) and load them in order.

1. With both files loaded, **Current list · Unit price** needs a choice. The report is empty and export is disabled.
2. Select **3 · Price**. SKU `007` moves from 25.00 to 32.00. The difference is **+7.00**.
3. Switch to **2 · Price**. The same SKU is unchanged. The importer can verify the arithmetic, but only the person familiar with the feed can decide which price matters.

### Verification

The [parser](../match.js) collects matching headers before assigning columns. A tie for price or SKU blocks comparison. The [tests](../match.test.cjs) cover both file positions, translated headers, optional names, currency mismatches and the exported amounts. Run `node --test match.test.cjs` from the repository root.

The app keeps the files in browser memory so the data stays local. The tradeoff is a per-file limit of 8 MB and 50,000 records.

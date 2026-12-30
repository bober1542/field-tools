# Field Tools · Catalog Match

Compare two supplier price lists by SKU before importing a new catalog. Inspect changes, identify duplicate records and export a review sheet for your team. The comparison runs in your browser and uses no external libraries or network requests.

[**Open the live demo**](https://field-tools-catalog-match.charmingmite32.chatgpt.site) · [Download the source ZIP](https://github.com/bober1542/field-tools/archive/refs/heads/main.zip)\n\n**Try it in a minute**

1. Open the live demo or download the ZIP, extract it and open `index.html` in a recent browser. Switch between English and Russian in the top bar.
2. Select **Review** in the sample. Open **Duplicate SKU** for `TR-070`. The current list has two prices, 33 and 39. The app preserves both source records and leaves the price difference blank.
3. Select **Changed** and sort **Change**. `CH-203` fell by 17.00 and `LT-012` rose by 7.50. **Export CSV** saves all four changed items.
4. Choose or drop a previous and current file. Picking the first file clears both demo inputs. Use **Map columns** to assign identifiers, prices and optional names. **Restore demo** clears local selections.

The sample uses fictional products. It contains 13 distinct SKUs, with 4 changed prices, 2 additions, 1 removal, 1 duplicate and 5 unchanged prices.

## Input

Save files as UTF-8 CSV or TSV with a header. Commas, semicolons, tabs and pipes are recognized. An example with decimal commas follows.

```csv
SKU;Product;Price
0017;Orbit desk lamp;91,50
0024;Maple tray;33,00
```

- Each file can contain up to 8 MB, 50,000 data records, 256 columns and 550,000 cells. Export Excel workbooks to CSV first.
- Identifiers retain their leading zeroes. They are trimmed and case-sensitive by default. If your catalog uses inconsistent capitalization, enable **Ignore SKU letter case**.
- Use one currency and the same unit of measure throughout. The tool handles nonnegative prices with up to two decimals. It detects conflicting USD, EUR and RUB markers. It cannot infer missing units or convert currencies.
- Only price changes affect a matched item's status. A renamed item at the same price is unchanged. Ambiguous values such as `1,234` require review.

## Review and export

Select a status to see both source records. Record numbers start at one after the header and skip blank rows. A repeated key produces a single review item containing every occurrence. Each blank key gets its own review item.

The UTF-8 export includes the filtered results across all pages, source record numbers, original prices and the signed difference. Import the SKU column as text to preserve leading zeroes in a spreadsheet. Formula-like text is prefixed with an apostrophe in the exported CSV.

Built as a demonstration with AI assistance. The sample data is synthetic. Please use made-up examples when opening a public issue about a different supplier format.\n\n## Development

Node.js 20+ is enough to run the tests or create an optional offline HTML file.

```sh
node --test match.test.cjs
node build.cjs
```

The build produces `Catalog-Match.html` with the CSS and JavaScript embedded. No install or server is needed. The comparison logic lives in `match.js`, separate from rendering and file input in `ui.js`.

## По-русски

Распакуйте архив и откройте `index.html` в браузере. Нажмите **RU**, если интерфейс на английском. Выберите старый и новый прайсы в CSV или TSV. В разделе **Выбрать столбцы** укажите артикул и цену для каждого файла. Чтобы увидеть исходные значения, нажмите на статус строки. Кнопка **Скачать CSV** выгрузит все строки, попавшие под фильтр.

Файлы обрабатываются на вашем устройстве. Для сообщений об ошибках и предложений используйте [GitHub Issues](https://github.com/bober1542/field-tools/issues). В открытой переписке используйте только вымышленные примеры.

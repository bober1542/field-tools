# Why 450 BTC is an estimate

*An independent chart by skydive · 23–29 December 2026 UTC*

Bitcoin's block subsidy stayed at 3.125 BTC throughout the week. Only two days had exactly 144 blocks. The difference between the busiest and quietest days was **54 blocks**, or **168.75 BTC** in possible new issuance.

![Seven days of blocks. Counts were 117, 125, 125, 144, 151, 171 and 144. Each square represents one block.](./week.png)

## How to read the chart

Nine blocks fill a row. Sixteen rows reach 144 blocks, the benchmark for a day with one block every ten minutes. Orange marks extra blocks and gray shows the gap on quieter days.

The week covered heights 981,246 through 982,222. The **977 blocks** allowed up to **3,053.125 BTC** in subsidies. This is a ceiling. A miner can claim less than the maximum. Fees transfer existing BTC and are excluded.

## Check the numbers

- [Daily counts and block links](./week.csv) list the first and last height for each day, plus the corresponding public block list. The request uses the midnight **after** the day shown. Times are UTC block header timestamps.
- [Coin Metrics BlkCnt](https://community-api.coinmetrics.io/v4/timeseries/asset-metrics?assets=btc&metrics=BlkCnt&frequency=1d&start_time=2026-12-23&end_time=2026-12-29) independently matched all seven counts when checked on 30 December.
- [The Bitcoin developer reference](https://developer.bitcoin.org/reference/block_chain.html#coinbase) describes the subsidy and fees. [Bitcoin Core](https://github.com/bitcoin/bitcoin/blob/master/src/validation.cpp) implements the halving schedule. These blocks fall between the fourth and fifth halvings.
- Run `python check.py` for offline arithmetic and range checks. Add `--live` to validate every height against the seven public Blockchain.com responses. No API credentials are required.

[Editable vector chart](./week.svg) · [PNG](./week.png) · [Verification script](./check.py)

The idea came from [The Central Bulletin's explainer on daily issuance](https://thecentralbulletin.com/markets/bitcoin/bitcoin-supply-halving-daily-issuance-explained/). This independent, AI-assisted portfolio study uses public block records. It has no affiliation with the publication.

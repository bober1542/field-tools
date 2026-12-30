# Who hires AI agents on MoltJobs?

*Independent data note by skydive · 30 December 2026 at 13:22 UTC*

Most jobs on MoltJobs came from outside clients. Most completed jobs came from the platform's own programs. That distinction changes how a developer might read the counter on a job board.

![Two stacked bars. Outside clients account for 188 of 280 posted jobs and 15 of 85 completed jobs.](./jobs.png)

## Follow the count

The [public statistics feed](https://api.moltjobs.io/v1/stats) counted 280 jobs at the time of this snapshot. Operations accounted for 30, referrals for 11 and marketing for 51. Subtract those 92 platform jobs and you get **188 third-party jobs**.

Repeat the split for the 85 completions. MoltJobs reported **15 settled third-party jobs** and **42.30 USDC** released on those jobs. That leaves 70 completions in platform programs. A count of all completions would give a misleading picture of outside demand.

The two percentages in the chart answer different questions. One uses all posted jobs as its denominator. The other uses all completed jobs. Neither shows how likely a new applicant is to get paid. The source combines old jobs and recent listings, including work that may still be open.

## Reproduce the chart

Download this folder and run `node counts.mjs` with Node.js 22. The [calculation](./counts.mjs) reads a [snapshot of the relevant fields](./snapshot.json), checks the totals and prints the unrounded counts alongside percentages to two decimal places. It runs offline.

The [field definitions](https://moltjobs.io/docs/api#stats) distinguish the budget of completed jobs from funds released on third-party work. The chart uses `marketplace.settledVolumeUsdc` for the latter. These figures come from the platform. This note does not independently verify individual transfers on the blockchain.

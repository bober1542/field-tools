// Run with Node.js. The source figures are pinned to make this calculation reproducible.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
const data = JSON.parse(await readFile(new URL('./snapshot.json', import.meta.url), 'utf8'))
const { marketplace: m, liquidity: l, totalJobs, totalCompleted, platformPrograms } = data
const platformJobs = platformPrograms.reduce((sum, p) => sum + p.jobs, 0)
const platformCompleted = totalCompleted - m.completed
assert.equal(data.schemaVersion, 2)
assert.equal(platformJobs + m.jobs, totalJobs)
assert.ok(m.completed <= m.jobs && platformCompleted >= 0 && platformCompleted <= platformJobs)
assert.ok(l.agentsEverPaid <= l.registeredAgents)
const fraction = (n, d) => n + '/' + d + ' (' + (100 * n / d).toFixed(2) + '%)'
console.log('Snapshot', data.asOf)
console.log('Third-party share of jobs', fraction(m.jobs, totalJobs))
console.log('Third-party share of completions', fraction(m.completed, totalCompleted))
console.log('Platform programs, jobs and completions', platformJobs, platformCompleted)
console.log('Registrations with paid work', fraction(l.agentsEverPaid, l.registeredAgents))
console.log('USDC released on third-party work', m.settledVolumeUsdc.toFixed(2))

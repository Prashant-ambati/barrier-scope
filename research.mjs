import { defaults, enumerate } from './model.mjs'
export const costs = [5, 2, 3, 2, 6]
export const labels = [
  'Utility',
  'Sensor',
  'Actuator',
  'Response',
  'Containment',
]
export const bundle = (mask) =>
  labels.filter((_, i) => mask & (1 << i)).join(' + ') || 'No change'
export const headers = [
  'mask',
  'cost',
  'baseline',
  'outage_stress',
  'response_stress',
  'max_regret',
  'selected',
]
export function compare(args = defaults, budget = 8) {
  if (!Number.isInteger(budget) || budget < 0 || budget > 18)
    throw Error('Budget must be 0–18')
  const plans = []
  for (let mask = 0; mask < 32; mask++) {
    const cost = costs.reduce((s, c, i) => s + ((1 << i) & mask ? c : 0), 0)
    if (cost > budget) continue
    const rates = [0, 1, 4].map((stress) => {
      const input = args.map((v, i) => {
        if (!i) return v
        const stressed = Math.min(100, v * (i === stress ? 3 : 1))
        return mask & (1 << (i - 1)) ? stressed * 0.5 : stressed
      })
      return enumerate(input).frequency * 1000
    })
    plans.push([mask, cost, ...rates])
  }
  const best = [2, 3, 4].map((i) => Math.min(...plans.map((row) => row[i])))
  for (const plan of plans)
    plan.push(Math.max(...best.map((v, i) => plan[i + 2] - v)))
  plans.sort((a, b) => a[5] - b[5] || a[1] - b[1] || a[0] - b[0])
  return plans.map((row, i) => [...row, Number(i === 0)])
}
export const settings = ['Budget · illustrative credits', 0, 18, 1, 8]
export function view(args, budget) {
  const rows = compare(args, budget),
    winner = rows[0],
    base = rows.find((r) => !r[0])
  return {
    rows,
    title: bundle(winner[0]),
    summary:
      winner[1] +
      ' credits spent · ' +
      rows.length +
      ' feasible bundles · ' +
      winner[5].toFixed(3) +
      ' maximum regret per 1,000 years',
    chart: ['Base case', 'Shared outage ×3', 'Missed response ×3'].map(
      (label, j) => [label, base[j + 2], winner[j + 2]],
    ),
    legend: ['No change', 'Selected bundle'],
    columns: ['Bundle', 'Cost', 'Base', 'Outage ×3', 'Miss ×3', 'Regret'],
    table: rows.map(([mask, cost, ...tail]) => [
      bundle(mask),
      cost,
      ...tail.slice(0, 4).map((v) => v.toFixed(3)),
    ]),
  }
}
export function reference() {
  return Array.from({ length: 19 }, (_, i) =>
    compare(defaults, i)
      .sort((a, b) => a[0] - b[0])
      .map((row) => [i, ...row]),
  ).flat()
}

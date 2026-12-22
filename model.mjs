// Conditional on an initiating demand, five independent primitive faults
// feed two dependent prevention layers and one mitigation layer.
export const defaults = [2, 1, 4, 8, 10, 20]
export const names = [
  'Shared outage',
  'Sensor fault',
  'Trip actuator fault',
  'Missed response',
  'Containment failure',
]
export function enumerate([demands, ...percent]) {
  if (
    percent.length !== 5 ||
    !Number.isFinite(demands) ||
    demands < 0 ||
    percent.some((p) => !(p >= 0 && p <= 100))
  )
    throw Error('Invalid parameters')
  const p = percent.map((x) => x / 100)
  const rows = Array.from({ length: 32 }, (_, mask) => {
    const flags = p.map((_, i) => Number(!!(mask & (1 << i))))
    const [shared, sensor, actuator, miss, leak] = flags
    const weight = p.reduce((a, v, i) => a * (flags[i] ? v : 1 - v), 1)
    const trip = shared || sensor || actuator
    const alarm = shared || miss
    const outcome = !trip ? 0 : !alarm ? 1 : !leak ? 2 : 3
    return { flags, weight, outcome }
  })
  const outcomes = [0, 1, 2, 3].map((k) =>
    rows.reduce((a, x) => a + (x.outcome === k ? x.weight : 0), 0),
  )
  const [c, s, v, h, m] = p,
    frequency = demands * outcomes[3]
  const naive =
    demands * (c + (1 - c) * (s + v - s * v)) * (c + (1 - c) * h) * m
  const sharedShare = outcomes[3] ? (c * m) / outcomes[3] : 0
  return {
    rows,
    outcomes,
    frequency,
    naive,
    sharedShare,
    annual: -Math.expm1(-frequency),
  }
}
export function study(args = defaults) {
  const base = enumerate(args)
  const changes = names
    .map((name, i) => {
      const copy = args.slice()
      copy[i + 1] /= 2
      const rate = enumerate(copy).frequency
      return { name, rate, avoided: base.frequency - rate }
    })
    .sort((a, b) => b.avoided - a.avoided)
  return { ...base, changes }
}
export function report(args = defaults) {
  const r = study(args)
  return [
    [
      'demands_per_year',
      ...names.map((n) => n + ' percent'),
      ...names.map((n) => n + ' flag'),
      'conditional_probability',
      'outcome',
      'annual_frequency',
    ],
    ...r.rows.map((x) => [
      ...args,
      ...x.flags,
      x.weight,
      ['Trip', 'Operator', 'Contained', 'Release'][x.outcome],
      x.weight * args[0],
    ]),
  ]
}

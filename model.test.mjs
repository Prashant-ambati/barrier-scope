import test from 'node:test'
import assert from 'node:assert/strict'
import { enumerate, defaults, study, report } from './model.mjs'
const close = (x, y) => assert.ok(Math.abs(x - y) < 1e-10)
test('Enumeration matches conditioning and conserves probability across 1024 cases', () => {
  for (let n = 0; n < 1024; n++) {
    const p = Array.from(
      { length: 5 },
      (_, i) => [0, 0.07, 0.42, 1][(n >> (2 * i)) & 3],
    )
    const [c, s, v, h, m] = p
    const r = enumerate([3, ...p.map((x) => 100 * x)])
    close(r.frequency, 3 * m * (c + (1 - c) * (s + v - s * v) * h))
    close(
      r.outcomes.reduce((x, y) => x + y),
      1,
    )
    assert.ok(r.frequency >= r.naive - 1e-11)
  }
})
test('No shared cause restores independence', () => {
  const r = enumerate([2, 0, 4, 8, 10, 20])
  close(r.naive, r.frequency)
})
test('Counterfactuals never increase risk', () => {
  const r = study()
  close(r.frequency, 0.00862528)
  assert.ok(r.changes.every((c) => c.avoided >= 0))
  assert.equal(r.changes[0].name, 'Containment failure')
})
test('CSV contains each binary combination and all release contributions', () => {
  const rows = report().slice(1)
  assert.equal(new Set(rows.map((r) => r.slice(6, 11).join(''))).size, 32)
  close(
    rows
      .filter((x) => x.at(-2) === 'Release')
      .reduce((a, v) => a + v.at(-1), 0),
    enumerate(defaults).frequency,
  )
})
test('Out-of-domain inputs rejected', () =>
  assert.throws(() => enumerate([1, -1, 2, 3, 4, 5])))

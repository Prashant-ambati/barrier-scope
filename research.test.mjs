import test from 'node:test'
import assert from 'node:assert/strict'
import { compare } from './research.mjs'
import { defaults } from './model.mjs'
test('Every budget respects feasibility and uses componentwise regret', () => {
  for (let budget = 0; budget <= 18; budget++) {
    const rows = compare(defaults, budget)
    assert.equal(rows.filter((x) => x.at(-1)).length, 1)
    assert.ok(rows.every((x) => x[1] <= budget))
    const best = [2, 3, 4].map((i) => Math.min(...rows.map((x) => x[i])))
    for (const x of rows) {
      assert.equal(x[5], Math.max(...best.map((b, j) => x[j + 2] - b)))
      assert.ok(x[5] >= rows[0][5])
    }
  }
})
test('No possible releases favors spending nothing', () => {
  const r = compare([1, 1, 20, 30, 25, 0], 18)
  assert.equal(r[0][0], 0)
  assert.ok(r.every((x) => x[5] === 0))
})
test('Full budget covers all faults and zero budget allows only status quo', () => {
  assert.equal(compare(defaults, 0).length, 1)
  assert.equal(compare(defaults, 18)[0][0], 31)
  assert.equal(compare()[0][0], 24)
  assert.throws(() => compare(defaults, -1))
})
test('Stress capped before halving', () => {
  const plan = compare([1, 0, 100, 0, 60, 100], 18).find((x) => x[0] === 8)
  assert.ok(Math.abs(plan[4] - 500) < 1e-9)
})

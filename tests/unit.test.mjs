import test from 'node:test';
import assert from 'node:assert/strict';
import { below, count, measure, Scribble } from '../src/index.js';

// Chi-square: how far the counts are from "all equally often". The limit is so generous that a fair generator fails about once in a million runs.
const spread = (draw, n, rounds) => {
  const c = Array(n).fill(0); for (let i = 0; i < rounds; i++) c[draw()]++;
  const e = rounds / n; return c.reduce((s, x) => s + (x - e) ** 2 / e, 0);
};
const limit = n => { const k = n - 1, z = 4.9; return k * (1 - 2 / (9 * k) + z * Math.sqrt(2 / (9 * k))) ** 3; };

test('the same scribble gives every field equally often', () => {
  for (const [stroke, n] of [[1, 6], [23, 6], [23, 22], [500, 49]]) {
    const x = spread(() => count(stroke, n).field - 1, n, 100000);
    assert.ok(x < limit(n), `stroke ${stroke}, ${n} fields: ${x.toFixed(1)} is over ${limit(n).toFixed(1)}`);
  }
});
test('a scribble cannot be aimed: long, short or picked after the last result', () => {
  let last = 1; // someone who tries to adjust the next line to the last result
  const x = spread(() => { last = count(6 - last + 20, 6).field; return last - 1; }, 6, 100000);
  assert.ok(x < limit(6), x.toFixed(1));
});
test('the sum can be counted by hand', () => {
  assert.deepEqual(count(23, 6, 4), { stroke: 23, surprise: 4, total: 27, fields: 6, field: 3 });
  for (let i = 0; i < 1000; i++) {
    const r = count(1 + i, 22); let at = 0;
    for (let k = 0; k < r.total; k++) at = at % 22 + 1;
    assert.equal(at, r.field); assert.ok(r.surprise >= 1 && r.surprise <= 22);
  }
});
test('int, pick, degrees and random stay in range', () => {
  const s = new Scribble(17), seen = new Set();
  for (let i = 0; i < 5000; i++) {
    const v = s.int(-2, 3); assert.ok(v >= -2 && v <= 3); seen.add(v);
    assert.equal(s.last.stroke + s.last.surprise, s.last.total);
    assert.ok(['a', 'b'].includes(s.pick(['a', 'b'])));
    const d = s.degrees(); assert.ok(d >= 0 && d < 360);
    const r = s.random(); assert.ok(r >= 0 && r < 1);
  }
  assert.equal(seen.size, 6);
  assert.throws(() => s.pick([]), RangeError);
});
test('longer lines give higher numbers, on every screen size', () => {
  const line = (n, w) => Array.from({ length: n }, (_, i) => ({ x: i * w / 40, y: 0 }));
  assert.ok(measure(line(80, 400)) > measure(line(20, 400)));
  assert.equal(measure(line(40, 400), 400), measure(line(40, 200), 200));
  assert.equal(measure([{ x: 1, y: 1 }]), 1);
});
test('wrong input is refused', () => { for (const n of [0, -1, 1.5, NaN, 2 ** 33]) assert.throws(() => below(n), RangeError); });

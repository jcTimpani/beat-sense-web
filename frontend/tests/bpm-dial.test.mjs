import test from "node:test";
import assert from "node:assert/strict";
import { clampBpm, shortestAngleDelta, integrateDial } from "../src/lib/bpm-dial.ts";

test("rounds and clamps a manually entered tempo", () => {
  assert.equal(clampBpm(123.8, 30, 300), 124);
  assert.equal(clampBpm(1, 30, 300), 30);
  assert.equal(clampBpm(999, 30, 300), 300);
});

test("crossing the angle seam preserves direction", () => {
  assert.equal(shortestAngleDelta(179, -179), 2);
  assert.equal(shortestAngleDelta(-179, 179), -2);
});

test("small clockwise movements accumulate into a single step", () => {
  const first = integrateDial(120, 0, 3, 5, 30, 300);
  assert.deepEqual(first, { value: 120, carry: 3 });
  assert.deepEqual(integrateDial(first.value, first.carry, 3, 5, 30, 300),
    { value: 121, carry: 1 });
});

test("counterclockwise movement decreases BPM", () => {
  assert.deepEqual(integrateDial(120, 0, -13, 5, 30, 300),
    { value: 118, carry: -3 });
});

test("motion stops at limits rather than wrapping", () => {
  assert.deepEqual(integrateDial(299, 0, 80, 5, 30, 300), { value: 300, carry: 0 });
  assert.deepEqual(integrateDial(31, 0, -70, 5, 30, 300), { value: 30, carry: 0 });
});

test("reversing at a limit immediately accumulates movement", () => {
  const limit = integrateDial(300, 0, 100, 5, 30, 300);
  assert.deepEqual(integrateDial(limit.value, limit.carry, -5, 5, 30, 300),
    { value: 299, carry: 0 });
  const low = integrateDial(30, 0, -100, 5, 30, 300);
  assert.deepEqual(integrateDial(low.value, low.carry, 5, 5, 30, 300),
    { value: 31, carry: 0 });
});

test("slow movement away from either limit still accumulates", () => {
  const high = integrateDial(300, 0, -3, 5, 30, 300);
  assert.deepEqual(high, { value: 300, carry: -3 });
  assert.deepEqual(integrateDial(high.value, high.carry, -2, 5, 30, 300),
    { value: 299, carry: 0 });
  const low = integrateDial(30, 0, 3, 5, 30, 300);
  assert.deepEqual(low, { value: 30, carry: 3 });
  assert.deepEqual(integrateDial(low.value, low.carry, 2, 5, 30, 300),
    { value: 31, carry: 0 });
});

import test from "node:test";
import assert from "node:assert/strict";
import { clampBpm, shortestAngleDelta, integrateDial, BPM_PER_QUARTER_TURN, DEGREES_PER_BPM, dialRotation, DIAL_TICKS, BPM_PER_MINOR_TICK } from "../src/lib/bpm-dial.ts";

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
  const first = integrateDial(120, 0, 3, DEGREES_PER_BPM, 30, 300);
  assert.deepEqual(first, { value: 120, carry: 3 });
  assert.deepEqual(integrateDial(first.value, first.carry, 3, DEGREES_PER_BPM, 30, 300),
    { value: 121, carry: 1.5 });
});

test("counterclockwise movement decreases BPM", () => {
  assert.deepEqual(integrateDial(120, 0, -13, DEGREES_PER_BPM, 30, 300),
    { value: 118, carry: -4 });
});

test("motion stops at limits rather than wrapping", () => {
  assert.deepEqual(integrateDial(299, 0, 80, DEGREES_PER_BPM, 30, 300), { value: 300, carry: 0 });
  assert.deepEqual(integrateDial(31, 0, -70, DEGREES_PER_BPM, 30, 300), { value: 30, carry: 0 });
});

test("reversing at a limit immediately accumulates movement", () => {
  const limit = integrateDial(300, 0, 100, DEGREES_PER_BPM, 30, 300);
  assert.deepEqual(integrateDial(limit.value, limit.carry, -DEGREES_PER_BPM, DEGREES_PER_BPM, 30, 300),
    { value: 299, carry: 0 });
  const low = integrateDial(30, 0, -100, DEGREES_PER_BPM, 30, 300);
  assert.deepEqual(integrateDial(low.value, low.carry, DEGREES_PER_BPM, DEGREES_PER_BPM, 30, 300),
    { value: 31, carry: 0 });
});

test("slow movement away from either limit still accumulates", () => {
  const high = integrateDial(300, 0, -3, DEGREES_PER_BPM, 30, 300);
  assert.deepEqual(high, { value: 300, carry: -3 });
  assert.deepEqual(integrateDial(high.value, high.carry, -1.5, DEGREES_PER_BPM, 30, 300),
    { value: 299, carry: 0 });
  const low = integrateDial(30, 0, 3, DEGREES_PER_BPM, 30, 300);
  assert.deepEqual(low, { value: 30, carry: 3 });
  assert.deepEqual(integrateDial(low.value, low.carry, 1.5, DEGREES_PER_BPM, 30, 300),
    { value: 31, carry: 0 });
});


test("cardinal tick spacing is 20 BPM and 120 BPM is at the top", () => {
  assert.equal(BPM_PER_QUARTER_TURN, 20);
  assert.equal(dialRotation(120), 0);
  assert.equal(dialRotation(140), 90);
  assert.equal(dialRotation(160), 180);
  assert.equal(dialRotation(180), 270);
  assert.equal(dialRotation(200), 360);
  assert.equal(dialRotation(100), -90);
  for (let bpm = 30; bpm <= 300; bpm++) {
    assert.equal(dialRotation(bpm) % 90 === 0, bpm % 20 === 0);
  }
});

test("drag movement matches the visual tick scale", () => {
  const next = integrateDial(120, 0, 90, DEGREES_PER_BPM, 30, 300);
  assert.deepEqual(next, { value: 140, carry: 0 });
  assert.equal(dialRotation(next.value) - dialRotation(120), 90);
  assert.deepEqual(integrateDial(120, 0, -90, DEGREES_PER_BPM, 30, 300),
    { value: 100, carry: 0 });
});


test("minor ticks match 5 BPM increments and four major marks", () => {
  assert.equal(BPM_PER_MINOR_TICK, 5);
  assert.equal(DIAL_TICKS.length, 16);
  assert.deepEqual(DIAL_TICKS.filter(tick => tick.major).map(tick => tick.angle),
    [0, 90, 180, 270]);
  for (const [index, tick] of DIAL_TICKS.entries()) {
    assert.equal(tick.angle, dialRotation(120 + index * 5));
  }
});

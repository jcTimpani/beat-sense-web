// Each cardinal tick is 20 BPM apart. The dial is still relative and can
// make multiple revolutions across the supported tempo range.
export const BPM_PER_QUARTER_TURN = 20;
export const DEGREES_PER_BPM = 90 / BPM_PER_QUARTER_TURN;
export const DIAL_REFERENCE_BPM = 120;
export const BPM_PER_MINOR_TICK = 5;

// Fixed markers repeat once per revolution; each quarter-turn is a major tick.
export const DIAL_TICKS = Array.from(
  { length: 360 / (BPM_PER_MINOR_TICK * DEGREES_PER_BPM) },
  (_, index) => {
    const offsetBpm = index * BPM_PER_MINOR_TICK;
    return {
      angle: offsetBpm * DEGREES_PER_BPM,
      major: offsetBpm % BPM_PER_QUARTER_TURN === 0,
    };
  },
);

export function dialRotation(value: number): number {
  return (value - DIAL_REFERENCE_BPM) * DEGREES_PER_BPM;
}

export function clampBpm(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function shortestAngleDelta(previous: number, next: number): number {
  return ((next - previous + 540) % 360) - 180;
}

export function integrateDial(
  value: number,
  carry: number,
  delta: number,
  unitsPerBpm: number,
  min: number,
  max: number,
): { value: number; carry: number } {
  const total = carry + delta;
  // Don't accumulate motion against a limit; reversing must respond immediately.
  if ((value === min && total < 0) || (value === max && total > 0)) {
    return { value, carry: 0 };
  }
  const steps = Math.trunc(total / unitsPerBpm);
  const next = clampBpm(value + steps, min, max);
  return {
    value: next,
    carry: (next === min && steps < 0) || (next === max && steps > 0)
      ? 0 : total - steps * unitsPerBpm,
  };
}

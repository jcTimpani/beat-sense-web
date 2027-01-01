// The dial is relative: its angle is not tied to a specific BPM.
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

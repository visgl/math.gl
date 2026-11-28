// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors

/**
 * Returns the sign of a number: -1, 0 or 1.
 * @param value - The number.
 * @returns The sign.
 */
function sign(value: number): number {
  return value > 0 ? 1 : value < 0 ? -1 : 0;
}

/**
 * Returns the shape-preserving slope at an end point (three-point rule, Moler 2004, ch. 3).
 * @param h0 - Width of the interval at the end.
 * @param h1 - Width of the next interval.
 * @param delta0 - Secant slope of the interval at the end.
 * @param delta1 - Secant slope of the next interval.
 * @returns The end slope.
 */
function getEndSlope(h0: number, h1: number, delta0: number, delta1: number): number {
  const slope = ((2 * h0 + h1) * delta0 - h0 * delta1) / (h0 + h1);
  if (sign(slope) !== sign(delta0)) return 0;
  if (sign(delta0) !== sign(delta1) && Math.abs(slope) > 3 * Math.abs(delta0)) return 3 * delta0;
  return slope;
}

/**
 * Creates a shape-preserving piecewise cubic Hermite interpolant (PCHIP).
 *
 * Interior slopes are the weighted harmonic mean of the adjacent secant slopes (Fritsch and
 * Butland 1984), or 0 where the secants differ in sign or one is 0. End slopes use the
 * three-point rule in Moler (2004), chapter 3. Two knots give linear interpolation. Values
 * outside the knots extrapolate the end cubic.
 * @param x - Knot positions, strictly increasing, at least 2.
 * @param y - Knot values, one for each position.
 * @returns A function that evaluates the interpolant; a binary search finds the interval.
 * @throws {RangeError} When the lengths differ, there are fewer than 2 knots or x does not increase.
 */
export function createPchip(x: ArrayLike<number>, y: ArrayLike<number>): (value: number) => number {
  const n = x.length;
  if (n < 2 || y.length !== n) {
    throw new RangeError(
      `pchip needs at least 2 knots and equal lengths, got ${n} and ${y.length}`
    );
  }
  const h = new Float64Array(n - 1);
  const delta = new Float64Array(n - 1);
  for (let i = 0; i < n - 1; i++) {
    h[i] = x[i + 1] - x[i];
    if (!(h[i] > 0)) throw new RangeError(`pchip x must increase strictly at index ${i + 1}`);
    delta[i] = (y[i + 1] - y[i]) / h[i];
  }
  const slope = new Float64Array(n);
  if (n === 2) {
    slope[0] = delta[0];
    slope[1] = delta[0];
  } else {
    for (let i = 1; i < n - 1; i++) {
      if (delta[i - 1] * delta[i] > 0) {
        const w1 = 2 * h[i] + h[i - 1];
        const w2 = h[i] + 2 * h[i - 1];
        slope[i] = (w1 + w2) / (w1 / delta[i - 1] + w2 / delta[i]);
      }
    }
    slope[0] = getEndSlope(h[0], h[1], delta[0], delta[1]);
    slope[n - 1] = getEndSlope(h[n - 2], h[n - 3], delta[n - 2], delta[n - 3]);
  }

  return (value: number): number => {
    // Binary search for the last knot at or below the value, clamped to a valid interval.
    let low = 0;
    let high = n - 2;
    while (low < high) {
      const mid = (low + high + 1) >> 1;
      if (x[mid] <= value) low = mid;
      else high = mid - 1;
    }
    const t = (value - x[low]) / h[low];
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * y[low] +
      (t3 - 2 * t2 + t) * h[low] * slope[low] +
      (-2 * t3 + 3 * t2) * y[low + 1] +
      (t3 - t2) * h[low] * slope[low + 1]
    );
  };
}

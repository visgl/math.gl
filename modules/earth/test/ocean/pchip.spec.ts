// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors

import {expect, test} from 'vitest';
import {createPchip} from '../../src/ocean/pchip';

test('ocean#pchip reproduces linear data exactly', () => {
  const f = createPchip([0, 1, 3, 4], [1, 4, 10, 13]);
  for (const x of [0.5, 2, 3.7]) expect(f(x)).toBeCloseTo(3 * x + 1, 14);
});

test('ocean#pchip preserves monotone data without overshoot', () => {
  const f = createPchip([0, 1, 2, 3], [0, 0, 1, 1]);
  expect(f(0.5)).toBe(0);
  expect(f(2.5)).toBe(1);
  let previous = f(0);
  for (let i = 1; i <= 300; i++) {
    const value = f(i * 0.01);
    expect(value).toBeGreaterThanOrEqual(previous - 1e-15);
    expect(value).toBeGreaterThanOrEqual(0);
    expect(value).toBeLessThanOrEqual(1);
    previous = value;
  }
});

test('ocean#pchip passes through every knot', () => {
  const x = [0, 0.5, 2, 3.5, 7];
  const y = [2, -1, 4, 4.5, 0];
  const f = createPchip(x, y);
  x.forEach((xi, i) => expect(f(xi)).toBeCloseTo(y[i], 14));
});

test('ocean#pchip with two knots is linear', () => {
  const f = createPchip([1, 3], [2, 6]);
  expect(f(1.5)).toBeCloseTo(3, 14);
  expect(f(2.5)).toBeCloseTo(5, 14);
});

test('ocean#pchip clamps the end slope to 3 times the end secant', () => {
  // x = [0, 1, 2], y = [0, 1, -4]: h0 = h1 = 1, delta0 = 1, delta1 = -5.
  // End rule: slope = ((2 h0 + h1) delta0 - h0 delta1) / (h0 + h1) = (3 + 5) / 2 = 4.
  // The sign matches delta0, the secants differ in sign and 4 > 3 |delta0|, so slope0 = 3.
  // The interior slope at x = 1 is 0 (secants differ in sign).
  // At t = 0.5 on the first interval: h00 = h01 = 0.5, h10 = 0.125, h11 = -0.125.
  // f(0.5) = 0.5 * 0 + 0.125 * 3 + 0.5 * 1 - 0.125 * 0 = 0.875. Without the clamp it is 1.
  const f = createPchip([0, 1, 2], [0, 1, -4]);
  expect(f(0.5)).toBeCloseTo(0.875, 14);
});

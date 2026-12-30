// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import assert from 'node:assert/strict';

/** Assert that two numbers differ by no more than a tolerance. */
export function near(actual, expected, tolerance, message = 'value') {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${message}: ${actual} differs from ${expected} by more than ${tolerance}`
  );
}

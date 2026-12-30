// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  RANGE_PALETTE,
  TIDE_PALETTE,
  getGradient,
  getTideColor
} from '../../../../../examples/earth/tide-globe/src/colors.js';
import {near} from './near.js';

/** Return the relative luminance of a color, from 0 to 1. */
function getLuminance(color) {
  const [r, g, b] = color.map(value =>
    value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

test('the ends and the middle of the tide scale have the colors of the palette', () => {
  assert.deepEqual(getTideColor(-2, 2), TIDE_PALETTE[0]);
  assert.deepEqual(getTideColor(0, 2), TIDE_PALETTE[2]);
  assert.deepEqual(getTideColor(2, 2), TIDE_PALETTE[4]);
  // Heights outside the scale have the color of the nearest end.
  assert.deepEqual(getTideColor(-9, 2), TIDE_PALETTE[0]);
  assert.deepEqual(getTideColor(9, 2), TIDE_PALETTE[4]);
});

test('the color changes linearly between two colors of the palette', () => {
  const color = getTideColor(1.5, 2);
  for (let k = 0; k < 3; k++) near(color[k], (TIDE_PALETTE[3][k] + TIDE_PALETTE[4][k]) / 2, 1e-9);
});

test('a larger tide is always brighter', () => {
  for (const sign of [-1, 1]) {
    let last = -1;
    for (let i = 0; i <= 20; i++) {
      const luminance = getLuminance(getTideColor((sign * i) / 20, 1));
      assert.ok(luminance > last, `height ${(sign * i) / 20}`);
      last = luminance;
    }
  }
  const luminances = RANGE_PALETTE.map(getLuminance);
  assert.deepEqual(
    [...luminances].sort((a, b) => a - b),
    luminances
  );
});

test('the gradient of the legend has all colors of a palette', () => {
  assert.match(getGradient(TIDE_PALETTE), /^linear-gradient\(to right(, rgb\(\d+ \d+ \d+\)){5}\)$/);
});

// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
//
// Color scales. The shader of the globe has the same formula as `getPaletteColor`.

/**
 * Five colors in equal steps. Each color has red, green and blue from 0 to 1.
 * @typedef {[number, number, number][]} Palette
 */

/** Return the colors of a list of hexadecimal colors. */
const parseColors = colors =>
  colors.map(color => [1, 3, 5].map(i => Number.parseInt(color.slice(i, i + 2), 16) / 255));

/** Colors of the tide height: blue below the mean sea level, dark at this level, orange above it. */
export const TIDE_PALETTE = parseColors(['#a8dcff', '#2f83c4', '#14202c', '#c8661c', '#ffd596']);

/** Color of a sea without tidal constants. */
export const NO_DATA_COLOR = [0.15, 0.19, 0.24];

/** Colors of the tidal range, from small to large. */
export const RANGE_PALETTE = parseColors(['#132a2e', '#1a4c50', '#23827e', '#58c0b2', '#d4f7ef']);

/** Return the color at a position from 0 to 1. */
function getPaletteColor(palette, position) {
  const scaled = Math.min(4, Math.max(0, 4 * position));
  const i = Math.min(3, Math.floor(scaled));
  const [a, b] = [palette[i], palette[i + 1]];
  return a.map((value, k) => value + (scaled - i) * (b[k] - value));
}

/**
 * Return the color of a tide height, from 0 to 1.
 * @param {number} height - m.
 * @param {number} limit - Height of the last color, m.
 */
export function getTideColor(height, limit) {
  return getPaletteColor(TIDE_PALETTE, (height / limit + 1) / 2);
}

/** Return the CSS gradient of a palette for the legend. */
export function getGradient(palette) {
  const colors = palette.map(color => `rgb(${color.map(c => Math.round(255 * c)).join(' ')})`);
  return `linear-gradient(to right, ${colors.join(', ')})`;
}

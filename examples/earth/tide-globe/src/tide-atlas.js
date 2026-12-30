// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
//
// Tidal constants of all seas: a grid of the world, and windows with finer grids.
//
// A grid has the parts H·cos κ and H·sin κ of each constituent. These parts are smooth where the
// phase κ jumps from 360° to 0°, so an interpolation between two nodes is correct.
import {toHalfFloat} from '@luma.gl/shaders';

/**
 * Tidal constants on a grid. The rows go from south to north, and the columns from west to east.
 * @typedef {object} TideGrid
 * @property {string} id
 * @property {number} west - Longitude of the first column, degrees.
 * @property {number} south - Latitude of the first row, degrees.
 * @property {number} step - Degrees between two nodes.
 * @property {number} columns
 * @property {number} rows
 * @property {Float32Array} values - Two parts for each constituent, m. One grid after the other.
 */

/**
 * @typedef {object} TideAtlas
 * @property {import('./tide-model.js').Name[]} names - Constituents.
 * @property {TideGrid[]} grids - The first grid is the world.
 */

/** In this many steps at the edge of a window, the coarse grid changes to the fine grid. */
export const WINDOW_MARGIN = 2;
/** A place with a smaller sum of amplitudes has no data, m. The shader has the same limit. */
export const SMALLEST_TIDE = 0.001;
/** Largest number of windows. The shader needs a fixed number. */
export const MAX_WINDOWS = 8;

/**
 * Read an atlas. The file has the length of its header, a JSON header and the values. Each value is
 * the difference from the sum of its neighbors: the west one, plus the south one, minus the one
 * between them.
 * @param {ArrayBuffer} buffer
 * @returns {TideAtlas}
 */
export function decodeAtlas(buffer) {
  const start = 4 + new DataView(buffer).getUint32(0, true);
  const {unit, names, grids} = JSON.parse(new TextDecoder().decode(buffer.slice(4, start)));
  const differences = new Int16Array(buffer.slice(start));
  const count = 2 * names.length;
  const total = grids.reduce((sum, {columns, rows}) => sum + count * columns * rows, 0);
  if (differences.length !== total) throw new Error('Tide atlas: unexpected size');
  let offset = 0;
  return {
    names,
    grids: grids.map(grid => {
      const size = count * grid.columns * grid.rows;
      const values = addDifferences(differences.subarray(offset, offset + size), grid);
      offset += size;
      return {...grid, values: values.map(value => value * unit)};
    })
  };
}

/** Return the values of a grid from the differences between neighbors. */
function addDifferences(differences, {columns, rows}) {
  const values = new Float32Array(differences.length);
  for (let start = 0; start < values.length; start += columns * rows) {
    for (let row = 0; row < rows; row++) {
      let sum = 0;
      for (let column = 0; column < columns; column++) {
        const i = start + row * columns + column;
        sum += differences[i];
        values[i] = sum + (row > 0 ? values[i - columns] : 0);
      }
    }
  }
  return values;
}

/**
 * Load an atlas.
 * @param {string} url - A file that is compressed with gzip. Its name does not end with `.gz`,
 *   because many servers then tell the browser to decompress it.
 * @param {AbortSignal} [signal] - Stops the request.
 * @returns {Promise<TideAtlas>}
 */
export async function loadAtlas(url, signal) {
  const response = await fetch(url, {signal});
  if (!response.ok) throw new Error(`Tide atlas: HTTP ${response.status}`);
  const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
  return decodeAtlas(await new Response(stream).arrayBuffer());
}

/** Return the parts of all constituents at a place in a grid, m. */
function sampleGrid({west, south, step, columns, rows, values}, longitude, latitude) {
  const u = Math.min(columns - 1, Math.max(0, (longitude - west) / step));
  const v = Math.min(rows - 1, Math.max(0, (latitude - south) / step));
  const x = Math.min(columns - 2, Math.floor(u));
  const y = Math.min(rows - 2, Math.floor(v));
  const [s, t] = [u - x, v - y];
  const size = columns * rows;
  return Float32Array.from({length: values.length / size}, (_, part) => {
    const i = part * size + y * columns + x;
    const lower = (1 - s) * values[i] + s * values[i + 1];
    const upper = (1 - s) * values[i + columns] + s * values[i + columns + 1];
    return (1 - t) * lower + t * upper;
  });
}

/** Return the part of the fine grid at a place, from 0 outside the window to 1. */
function getWindowPart({west, south, step, columns, rows}, longitude, latitude) {
  const u = (longitude - west) / step;
  const v = (latitude - south) / step;
  const distance = Math.min(u, columns - 1 - u, v, rows - 1 - v);
  const t = Math.min(1, Math.max(0, distance / WINDOW_MARGIN));
  return t * t * (3 - 2 * t);
}

/**
 * Return the tidal constants of a place.
 * @param {TideAtlas} atlas
 * @param {number} longitude - Degrees.
 * @param {number} latitude - Degrees.
 * @returns {Float32Array | null} H·cos κ and H·sin κ of each constituent, m. Null: no data.
 */
export function sampleAtlas({grids: [world, ...windows]}, longitude, latitude) {
  const east = world.west + 360 * Math.floor((longitude - world.west) / 360);
  const wrapped = longitude - east + world.west;
  const parts = sampleGrid(world, wrapped, latitude);
  for (const window of windows) {
    const share = getWindowPart(window, wrapped, latitude);
    if (share === 0) continue;
    const fine = sampleGrid(window, wrapped, latitude);
    for (let i = 0; i < parts.length; i++) parts[i] += share * (fine[i] - parts[i]);
  }
  let sum = 0;
  for (let i = 0; i < parts.length; i += 2) sum += Math.hypot(parts[i], parts[i + 1]);
  return sum < SMALLEST_TIDE ? null : parts;
}

/**
 * Return the texels of some grids for a 2D array texture with the format `rgba16float`. The grids are
 * side by side. Each texel has the parts of two constituents.
 * @param {TideGrid[]} grids
 * @returns {{width: number, height: number, depth: number, data: Uint16Array, starts: number[]}} The
 *   texture, and its column where each grid starts.
 */
export function createTexels(grids) {
  const starts = [];
  let width = 0;
  for (const {columns} of grids) {
    starts.push(width);
    width += columns;
  }
  const height = Math.max(...grids.map(({rows}) => rows));
  const count = grids[0].values.length / (grids[0].columns * grids[0].rows);
  const depth = Math.ceil(count / 4);
  const data = new Uint16Array(4 * width * height * depth);
  for (const [grid, {columns, rows, values}] of grids.entries()) {
    for (const [i, value] of values.entries()) {
      const column = i % columns;
      const row = Math.floor(i / columns) % rows;
      const part = Math.floor(i / (columns * rows));
      const texel = (Math.floor(part / 4) * height + row) * width + starts[grid] + column;
      data[4 * texel + (part % 4)] = toHalfFloat(value);
    }
  }
  return {width, height, depth, data, starts};
}

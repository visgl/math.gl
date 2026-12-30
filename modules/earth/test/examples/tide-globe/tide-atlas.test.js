// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import assert from 'node:assert/strict';
import test from 'node:test';
import {fromHalfFloat} from '@luma.gl/shaders';
import {
  createTexels,
  decodeAtlas,
  sampleAtlas
} from '../../../../../examples/earth/tide-globe/src/tide-atlas.js';
import {readAtlas} from './atlas-file.js';
import {near} from './near.js';

/** Meters for each step of a value in the file. */
const UNIT = 0.002;
/** The constituents of the test. */
const NAMES = ['M2', 'S2', 'K1'];
/** The grid of the world. */
const WORLD = {id: 'world', west: -180, south: -90, step: 10, columns: 37, rows: 19};
/** A window with a finer grid. */
const WINDOW = {id: 'bay', west: -70, south: 40, step: 1, columns: 11, rows: 9};
/** Another window with another size and another step. */
const SMALL_WINDOW = {id: 'gulf', west: 20, south: -10, step: 0.5, columns: 6, rows: 4};

/** Test field: smooth, and periodic around the Earth. */
const getValue = (part, longitude, latitude) =>
  (part + 1) * Math.cos((longitude * Math.PI) / 180) + latitude / 50;

/** Write an atlas in the format of the asset. */
function encodeAtlas(grids, getGridValue = (_, ...place) => getValue(...place)) {
  const header = new TextEncoder().encode(JSON.stringify({unit: UNIT, names: NAMES, grids}));
  const residuals = [];
  for (const grid of grids) {
    const {west, south, step, columns, rows} = grid;
    for (let part = 0; part < 2 * NAMES.length; part++) {
      const values = Array.from({length: rows * columns}, (_, i) => {
        const longitude = west + step * (i % columns);
        const latitude = south + step * Math.floor(i / columns);
        return Math.round(getGridValue(grid, part, longitude, latitude) / UNIT);
      });
      /** Return the value of a node, or 0 outside the grid. */
      const at = (row, column) => (row < 0 || column < 0 ? 0 : values[row * columns + column]);
      for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
          residuals.push(
            at(row, column) - at(row, column - 1) - at(row - 1, column) + at(row - 1, column - 1)
          );
        }
      }
    }
  }
  const buffer = new ArrayBuffer(4 + header.length + 2 * residuals.length);
  const view = new DataView(buffer);
  view.setUint32(0, header.length, true);
  new Uint8Array(buffer).set(header, 4);
  residuals.forEach((value, i) => view.setInt16(4 + header.length + 2 * i, value, true));
  return buffer;
}

test('decodeAtlas gives the values of all grids', () => {
  const atlas = decodeAtlas(encodeAtlas([WORLD, WINDOW]));
  assert.deepEqual(atlas.names, NAMES);
  assert.equal(atlas.grids.length, 2);
  for (const {west, south, step, columns, rows, values} of atlas.grids) {
    assert.equal(values.length, 6 * columns * rows);
    for (const [part, column, row] of [
      [0, 0, 0],
      [3, 5, 4],
      [5, columns - 1, rows - 1]
    ]) {
      const expected = getValue(part, west + step * column, south + step * row);
      near(values[(part * rows + row) * columns + column], expected, UNIT / 2 + 1e-6);
    }
  }
});

test('decodeAtlas: a file of another size is an error', () => {
  const buffer = encodeAtlas([WORLD]);
  assert.throws(() => decodeAtlas(buffer.slice(0, -2)), /size/);
});

test('sampleAtlas interpolates all parts, also across the antimeridian', () => {
  const atlas = decodeAtlas(encodeAtlas([WORLD]));
  const parts = sampleAtlas(atlas, 15, 25);
  assert.equal(parts.length, 6);
  for (let part = 0; part < 6; part++) {
    let expected = 0;
    for (const longitude of [10, 20]) {
      for (const latitude of [20, 30]) expected += getValue(part, longitude, latitude) / 4;
    }
    near(parts[part], expected, UNIT);
  }
  const [west, east] = [sampleAtlas(atlas, -180, 0), sampleAtlas(atlas, 180, 0)];
  const middle = sampleAtlas(atlas, 540, 0);
  for (let part = 0; part < 6; part++) {
    near(west[part], east[part], 1e-6);
    near(middle[part], east[part], 1e-6);
  }
  near(sampleAtlas(atlas, 0, 90)[0], getValue(0, 0, 90), UNIT);
});

test('sampleAtlas uses the window, and there is no step at its edge', () => {
  // The two grids have different values, so that the source of a value is clear.
  const getGridValue = ({id}) => (id === 'world' ? 1 : 2);
  const atlas = decodeAtlas(encodeAtlas([WORLD, WINDOW], getGridValue));
  near(sampleAtlas(atlas, -65, 44)[0], 2, 1e-6);
  near(sampleAtlas(atlas, -80, 44)[0], 1, 1e-6);
  near(sampleAtlas(atlas, -70, 44)[0], 1, 1e-6);
  const half = sampleAtlas(atlas, -69, 44)[0];
  assert.ok(half > 1.2 && half < 1.8, `value ${half}`);
});

test('sampleAtlas gives null where the sum of the amplitudes is less than 1 mm', () => {
  const size = WORLD.columns * WORLD.rows;
  for (const [amplitude, hasData] of [
    [0, false],
    [0.0004, false],
    [0.0006, true]
  ]) {
    // Two constituents: one with a cosine part, and one with a negative sine part.
    const values = Float32Array.from({length: 4 * size}, (_, i) => {
      return [amplitude, 0, 0, -amplitude][Math.floor(i / size)];
    });
    const parts = sampleAtlas({grids: [{...WORLD, values}]}, 50, 42);
    assert.equal(parts !== null, hasData, `two amplitudes of ${amplitude} m`);
  }
});

test('createTexels puts the grids side by side, with two constituents in each texel', () => {
  const {grids} = decodeAtlas(encodeAtlas([WINDOW, SMALL_WINDOW]));
  const {width, height, depth, data, starts} = createTexels(grids);
  assert.deepEqual([width, height, depth], [11 + 6, 9, 2]);
  assert.equal(data.length, 4 * 17 * 9 * 2);
  assert.deepEqual(starts, [0, 11]);
  for (const [i, {columns, rows, values}] of grids.entries()) {
    for (const [column, row] of [
      [0, 0],
      [3, 2],
      [columns - 1, rows - 1]
    ]) {
      for (let part = 0; part < 8; part++) {
        const layer = Math.floor(part / 4);
        const texel = 4 * ((layer * 9 + row) * 17 + starts[i] + column) + (part % 4);
        // The fourth constituent does not exist.
        const expected = part < 6 ? values[(part * rows + row) * columns + column] : 0;
        near(fromHalfFloat(data[texel]), expected, 0.004, `grid ${i}, part ${part}`);
      }
    }
  }
});

/** Constants of NOAA stations: amplitude in m and phase in degrees of M2, S2, K1 and O1. */
const STATIONS = [
  [
    'Boston',
    -71.05,
    42.354,
    [
      [1.371, 109.2],
      [0.208, 146.2],
      [0.143, 205.6],
      [0.116, 187.1]
    ]
  ],
  [
    'Bermuda',
    -64.703,
    32.373,
    [
      [0.367, 358.6],
      [0.08, 25.4],
      [0.067, 187],
      [0.054, 192.7]
    ]
  ],
  [
    'La Jolla',
    -117.257,
    32.867,
    [
      [0.5, 142],
      [0.204, 138.6],
      [0.332, 207],
      [0.213, 191.8]
    ]
  ],
  [
    'Guam',
    144.656,
    13.443,
    [
      [0.22, 291.4],
      [0.056, 306.7],
      [0.163, 64.7],
      [0.116, 43.6]
    ]
  ],
  [
    'Wake Island',
    166.618,
    19.291,
    [
      [0.277, 115.5],
      [0.141, 149.5],
      [0.062, 44.5],
      [0.049, 14.8]
    ]
  ],
  [
    'Kwajalein',
    167.736,
    8.732,
    [
      [0.467, 128],
      [0.262, 148.6],
      [0.101, 65.9],
      [0.065, 39.6]
    ]
  ]
];

test('the atlas of the example agrees with NOAA stations', () => {
  const atlas = readAtlas();
  assert.deepEqual(atlas.names, ['M2', 'S2', 'N2', 'K2', 'K1', 'O1', 'P1', 'Q1']);
  for (const [station, longitude, latitude, constants] of STATIONS) {
    const parts = sampleAtlas(atlas, longitude, latitude);
    for (const [i, name] of ['M2', 'S2', 'K1', 'O1'].entries()) {
      const [amplitude, phase] = constants[i];
      const angle = (phase * Math.PI) / 180;
      const part = 2 * atlas.names.indexOf(name);
      const difference = Math.hypot(
        parts[part] - amplitude * Math.cos(angle),
        parts[part + 1] - amplitude * Math.sin(angle)
      );
      const tolerance = 0.04 + 0.03 * amplitude;
      assert.ok(difference < tolerance, `${station}, ${name}: ${difference} m`);
    }
  }
});

test('the atlas has data for the open sea, and none for a continent', () => {
  const atlas = readAtlas();
  assert.equal(sampleAtlas(atlas, 90, 45), null);
  assert.ok(sampleAtlas(atlas, 180, 0));
  assert.deepEqual(sampleAtlas(atlas, 180, 0), sampleAtlas(atlas, -180, 0));
  // The North Pole is one place.
  for (const longitude of [-100, 0, 77]) {
    assert.deepEqual(sampleAtlas(atlas, longitude, 90), sampleAtlas(atlas, 180, 90));
  }
});

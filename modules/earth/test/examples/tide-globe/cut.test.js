// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createCut,
  createGround,
  createWater,
  extendLine,
  getLabelColumns,
  getMarks,
  getPlaces,
  getSeabedAltitude,
  getTideAltitude,
  getWallLines
} from '../../../../../examples/earth/tide-globe/src/cut.js';
import {
  GLOBE_RADIUS,
  getDirection,
  getDistance
} from '../../../../../examples/earth/tide-globe/src/geodesy.js';
import {near} from './near.js';

/** A line from the open sea to the Bay of Fundy. */
const LINE = [
  {longitude: -67, latitude: 43.74},
  {longitude: -66.3, latitude: 44.5},
  {longitude: -65.1, latitude: 45.3}
];
/** One constituent. The amplitude increases to the north. */
const getParts = (_, latitude) => Float32Array.from([latitude - 42, 0]);
/** The seabed goes up to the north, and there is land north of 45°. */
const getDepth = (_, latitude) => (latitude > 45 ? -30 : 200 * (45.2 - latitude));

/** Create a cut along the test line. */
const createTestCut = (options = {}) =>
  createCut(LINE, {getDepth, getParts, getLargest: parts => parts[0], ...options});

/** Return the altitude of a vertex, m, and check that it is above its column. */
function getVertexAltitude(mesh, column, vertex) {
  const position = mesh.attributes.POSITION.value.subarray(3 * vertex, 3 * vertex + 3);
  const radius = Math.hypot(...position);
  const direction = getDirection(column.longitude, column.latitude);
  for (let k = 0; k < 3; k++) near(position[k] / radius, direction[k], 1e-6);
  return radius - GLOBE_RADIUS;
}

test('the columns follow the line, with all its points', () => {
  const {line, columns, length} = createTestCut();
  assert.equal(line, LINE);
  near(length, getDistance(LINE[0], LINE[1]) + getDistance(LINE[1], LINE[2]), 1e-3);
  const points = columns.filter(({isPoint}) => isPoint);
  assert.deepEqual(
    points.map(({longitude, latitude}) => ({longitude, latitude})),
    LINE
  );
  for (let i = 1; i < columns.length; i++) {
    const step = getDistance(columns[i - 1], columns[i]);
    assert.ok(step > 0 && step < length / 200, `step ${step}`);
  }
});

test('a line across the antimeridian has longitudes without a jump', () => {
  for (const [start, end] of [
    [179, -178],
    [-179, 178]
  ]) {
    const line = [start, end].map((longitude, i) => ({longitude, latitude: 4 * i}));
    const places = getPlaces(line);
    for (const [i, {longitude}] of places.slice(1).entries()) {
      const step = Math.abs(longitude - places[i].longitude);
      assert.ok(step > 0 && step < 0.02, `step ${step}`);
    }
    near(Math.abs(places.at(-1).longitude - start), 3, 1e-9);
    // The places are the same as without this rule.
    near(getDistance(places.at(-1), line[1]), 0, 1e-3);
  }
});

test('the places of a line are on great circles', () => {
  const places = getPlaces([
    {longitude: -50, latitude: 50},
    {longitude: 10, latitude: 50}
  ]);
  // The great circle goes far north of the parallel.
  near(places[Math.floor(places.length / 2)].latitude, 53.99, 0.02);
  assert.deepEqual(getPlaces([LINE[0]]), [{...LINE[0], isPoint: true}]);
});

test('a line around the Earth has not more columns than a short line', () => {
  const far = [0, 90, 180, -90].map(longitude => ({longitude, latitude: 0}));
  const {columns} = createCut(far, {getDepth, getParts, getLargest: () => 1});
  assert.ok(columns.length < 450, `${columns.length} columns`);
});

test('the tide has its place above the seabed, for all depths and heights', () => {
  const cut = createTestCut();
  const lowest = getTideAltitude(cut, -cut.highest);
  assert.ok(lowest >= getSeabedAltitude(cut, 0));
  assert.equal(getSeabedAltitude(cut, cut.deepest), 0);
  assert.ok(cut.deepest >= 200 * (45.2 - 43.74));
  // Near the coast, the upper limit of the tide is 3 m or a little more.
  assert.ok(cut.highest >= 3 && cut.highest <= 4, `highest ${cut.highest}`);
  assert.ok(getTideAltitude(cut, 1) > getTideAltitude(cut, 0));
});

test('the wall is lower than its length, but not too low', () => {
  const cut = createTestCut();
  const top = getTideAltitude(cut, cut.highest);
  assert.ok(top > 0.1 * cut.length && top < 0.5 * cut.length, `${top} of ${cut.length}`);
});

test('the ground goes from the globe to the seabed, and land is above the tide', () => {
  const cut = createTestCut();
  const mesh = createGround(cut);
  for (const [i, column] of cut.columns.entries()) {
    near(getVertexAltitude(mesh, column, 2 * i), 0, 1);
    const top = getVertexAltitude(mesh, column, 2 * i + 1);
    if (column.isSea) near(top, getSeabedAltitude(cut, column.depth), 1);
    else assert.ok(top > getTideAltitude(cut, cut.highest) - 1);
  }
  assert.equal(mesh.indices.value.length, 6 * (cut.columns.length - 1));
});

test('the water goes from the seabed to the tide, and it ends at land', () => {
  const cut = createTestCut();
  const factors = [0.5, 0];
  const colors = {getColor: height => [height, 0, 0], bottom: [0, 0, 1], noData: [0, 1, 0]};
  const mesh = createWater(cut, {factors, ...colors});
  const wet = cut.columns.filter(({isSea}) => isSea);
  assert.ok(wet.length > 0 && wet.length < cut.columns.length);
  assert.equal(mesh.indices.value.length, 6 * (wet.length - 1));
  for (const [i, column] of cut.columns.entries()) {
    if (!column.isSea) continue;
    const height = 0.5 * (column.latitude - 42);
    near(getVertexAltitude(mesh, column, 2 * i), getSeabedAltitude(cut, column.depth), 1);
    near(getVertexAltitude(mesh, column, 2 * i + 1), getTideAltitude(cut, height), 1);
    const [, , low, high] = mesh.attributes.COLOR_0.value.subarray(6 * i, 6 * i + 6);
    near(high, height, 1e-6);
    assert.equal(low, 1);
  }
});

test('water without tidal constants stays at the mean sea level and has its own color', () => {
  const cut = createTestCut({getParts: () => null, getLargest: () => 0});
  assert.ok(cut.highest > 0);
  const colors = {getColor: () => [1, 0, 0], bottom: [0, 0, 1], noData: [0, 1, 0]};
  const mesh = createWater(cut, {factors: [1, 1], ...colors});
  near(getVertexAltitude(mesh, cut.columns[0], 1), getTideAltitude(cut, 0), 1);
  assert.deepEqual([...mesh.attributes.COLOR_0.value.subarray(0, 6)], [0, 0, 1, 0, 1, 0]);
});

test('the marks are at round values', () => {
  const cut = createTestCut();
  const {tide, seabed} = getMarks(cut);
  assert.ok(tide.some(({value}) => value === 0));
  assert.ok(tide.some(({value}) => value > 0) && tide.some(({value}) => value < 0));
  for (const {value, altitude} of tide) {
    assert.equal(value, Math.round(value * 10) / 10);
    near(altitude, getTideAltitude(cut, value), 1e-6);
    assert.ok(Math.abs(value) <= cut.highest);
  }
  assert.ok(seabed.length >= 1 && seabed.length <= 4);
  for (const {value, altitude} of seabed) {
    assert.equal(value % 50, 0);
    near(altitude, getSeabedAltitude(cut, value), 1e-6);
  }
});

test('a line needs two points for a cut', () => {
  assert.equal(createCut(LINE.slice(0, 1), {getDepth, getParts, getLargest: () => 1}), null);
  assert.equal(createCut([], {getDepth, getParts, getLargest: () => 1}), null);
});

test('a second click at the same place has no effect', () => {
  const line = extendLine(LINE, {longitude: -64.5, latitude: 45.3});
  assert.equal(line.length, 4);
  assert.equal(extendLine(line, {longitude: -64.5001, latitude: 45.3}), line);
});

test('getWallLines gives one line for each part of the sea', () => {
  // Land in the middle of the line.
  const getMiddleDepth = (_, latitude) => (Math.abs(latitude - 44.4) < 0.2 ? -10 : 80);
  const cut = createTestCut({getDepth: getMiddleDepth});
  const lines = getWallLines(cut, ({latitude}) => 1000 * latitude);
  assert.equal(lines.length, 2);
  assert.ok(lines[0].every(([, latitude]) => latitude < 44.4));
  assert.ok(lines[1].every(([, latitude]) => latitude > 44.4));
  for (const [longitude, latitude, altitude] of lines.flat()) {
    assert.ok(longitude < -65 && longitude > -67.1);
    assert.equal(altitude, 1000 * latitude);
  }
});

test('getWallLines has a gap where a column has no altitude', () => {
  const cut = createTestCut({getDepth: () => 80});
  const lines = getWallLines(cut, ({latitude}) => (Math.abs(latitude - 44) < 0.1 ? null : 5));
  assert.equal(lines.length, 2);
  assert.ok(lines.flat().every(([, latitude]) => Math.abs(latitude - 44) >= 0.1));
});

test('flat water with an elevation of 0 m is sea', () => {
  // Some terrain tiles have 0 m for all water near a coast.
  const {columns} = createTestCut({getDepth: () => 0});
  assert.ok(columns.every(({isSea, depth}) => isSea && depth === 0));
  const {columns: land} = createTestCut({getDepth: () => -0.5});
  assert.ok(land.every(({isSea}) => !isSea));
});

test('labels have some distance from each other, and the two ends always have one', () => {
  const line = [0, 1, 1.1, 1.2, 5, 9.7, 10].map(longitude => ({longitude, latitude: 0}));
  const cut = createCut(line, {getDepth, getParts, getLargest: () => 1});
  const longitudes = getLabelColumns(cut).map(({longitude}) => longitude);
  assert.deepEqual(longitudes, [0, 5, 10]);
  assert.equal(getLabelColumns(createTestCut()).length, 3);
});

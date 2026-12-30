// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import assert from 'node:assert/strict';
import test from 'node:test';
import {createCut} from '../../../../../examples/earth/tide-globe/src/cut.js';
import {
  createFixedLayers,
  createLineLayers,
  createMovingLayers
} from '../../../../../examples/earth/tide-globe/src/layers.js';

/** A short line across the antimeridian. */
const LINE = [
  {longitude: 179, latitude: 0},
  {longitude: -179, latitude: 1}
];
/** The time, the colors and the camera of the test. */
const OPTIONS = {factors: [0.5, 0], limit: 2, cameraBearing: 0};
/** Return the upper limit of the height with one constituent. */
const getLargest = parts => parts[0];

/** Create a cut without tidal constants west of a longitude. */
const createTestCut = west =>
  createCut(LINE, {
    getDepth: () => 100,
    getParts: longitude => (longitude < west ? null : Float32Array.from([1, 0])),
    getLargest
  });

/** Return the paths or the texts of a layer. */
const getData = (layers, name) => layers.find(({id}) => id === name).props.data;

/** Return the largest step between the longitudes of two points of a path, degrees. */
const getLargestStep = path =>
  Math.max(...path.slice(1).map(([longitude], i) => Math.abs(longitude - path[i][0])));

test('no line of a cut goes around the Earth at the antimeridian', () => {
  const cut = createTestCut(0);
  const fixed = createFixedLayers(cut, getLargest);
  const paths = [
    ...['mean', 'limits', 'seabed'].flatMap(name => getData(fixed, name)),
    ...getData(createMovingLayers(cut, OPTIONS), 'tide-line'),
    ...getData(createLineLayers(LINE, true), 'line')
  ];
  assert.equal(paths.length, 6);
  for (const path of paths) assert.ok(getLargestStep(path) < 0.02, `${getLargestStep(path)}°`);
});

test('a place without tidal constants has no line and no number', () => {
  const cut = createTestCut(180);
  const [first] = getData(createMovingLayers(cut, OPTIONS), 'tide-line');
  const limits = getData(createFixedLayers(cut, getLargest), 'limits');
  for (const line of [first, ...limits]) assert.ok(line[0][0] >= 180);
  const texts = getData(createMovingLayers(cut, OPTIONS), 'heights').map(({text}) => text);
  assert.deepEqual(texts, ['No data', '+0.5 m']);
});

test('the line of the user is visible only during the drawing', () => {
  assert.deepEqual(createLineLayers(LINE, false), []);
  assert.deepEqual(createLineLayers([], true), []);
  assert.equal(getData(createLineLayers(LINE, true), 'line-points').length, 2);
});

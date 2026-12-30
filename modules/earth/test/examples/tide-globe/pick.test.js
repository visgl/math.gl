// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createCut,
  getSeabedAltitude,
  getTideAltitude
} from '../../../../../examples/earth/tide-globe/src/cut.js';
import {getWallHits, pickCut} from '../../../../../examples/earth/tide-globe/src/pick.js';
import {near} from './near.js';

/** The line of sight goes down to the east: 0.1° for each 10 km. */
const getPlace = altitude => [10 - altitude / 100000, 20];
/** A line from south to north. */
const getLine = (longitude, south = 19, north = 21) => [
  {longitude, latitude: south},
  {longitude, latitude: north}
];
/** Altitudes where the search starts and ends, m. */
const LIMITS = {top: 0, bottom: -60000};

test('getWallHits gives the places where a line of sight crosses a wall', () => {
  const [hit] = getWallHits(getPlace, getLine(10.3), LIMITS);
  near(hit.longitude, 10.3, 1e-6, 'longitude');
  near(hit.latitude, 20, 1e-6, 'latitude');
  near(hit.altitude, -30000, 0.1, 'altitude');
  // The direction of the line does not change the result.
  const [back] = getWallHits(getPlace, getLine(10.3).reverse(), LIMITS);
  near(back.altitude, -30000, 0.1, 'from north to south');
  const folded = [...getLine(10.4), ...getLine(10.2, 21, 19)];
  const longitudes = getWallHits(getPlace, folded, LIMITS).map(({longitude}) => longitude);
  assert.equal(longitudes.length, 2);
  near(longitudes[0], 10.2, 1e-6, 'the first of two walls');
  near(longitudes[1], 10.4, 1e-6, 'the second wall');
});

test('getWallHits gives nothing where the line of sight has no crossing', () => {
  for (const [text, line] of [
    ['beside the wall', getLine(10.3, 20.1, 21)],
    ['on the other side', getLine(10.3, 18, 19.9)],
    ['below the limit', getLine(10.7)],
    ['above the limit', getLine(9.9)],
    ['the same point twice', getLine(10.3, 20, 20)],
    ['one point', getLine(10.3).slice(1)]
  ]) {
    assert.deepEqual(getWallHits(getPlace, line, LIMITS), [], text);
  }
});

test('pickCut gives the place on the water or on the ground, and looks over the water', () => {
  const line = getLine(9.8);
  /** Create a cut with a flat seabed. */
  const getCut = depth =>
    createCut(line, {
      getDepth: () => depth,
      getParts: () => Float32Array.from([1, 0]),
      getLargest: () => 1
    });
  const cut = getCut(100);
  const [factors, top] = [[0.5, 0], getTideAltitude(cut, 0.5)];
  /** Look at the wall from the west, at an altitude. */
  const lookAt = altitude => value => [9.8 + (altitude - value) / 1e6, 20];
  const water = pickCut(lookAt(top - 500), cut, factors);
  near(water.longitude, 9.8, 1e-6, 'longitude');
  assert.equal(water.column.depth, 100);
  near(water.column.latitude, 20, 0.01, 'column');
  assert.equal(pickCut(lookAt(top + 500), cut, factors), null);
  // The ground is also a part of the wall.
  const seabed = getSeabedAltitude(cut, 100);
  assert.equal(seabed, 0);
  assert.ok(pickCut(lookAt(100), cut, factors));
  // Land is higher than the tide.
  const land = getCut(-10);
  assert.ok(pickCut(lookAt(getTideAltitude(land, 0.99 * land.highest)), land, factors));
});

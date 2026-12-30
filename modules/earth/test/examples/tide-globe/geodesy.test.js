// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  EARTH_RADIUS,
  getBearing,
  getDestination,
  getDirection,
  getDistance,
  unwrapLongitude
} from '../../../../../examples/earth/tide-globe/src/geodesy.js';
import {near} from './near.js';

/** Degrees to radians. */
const RADIANS = Math.PI / 180;

test('getDestination and getDistance agree on a great circle', () => {
  for (const [longitude, latitude] of [
    [0, 0],
    [-125, 36],
    [179, -64],
    [20, 88]
  ]) {
    for (const degrees of [0, 37, 90, 200, 359]) {
      const start = {longitude, latitude};
      const end = getDestination(start, degrees * RADIANS, 750000);
      near(getDistance(start, end), 750000, 1e-3, `distance from (${longitude}, ${latitude})`);
      assert.ok(end.longitude >= -180 && end.longitude < 180, `longitude ${end.longitude}`);
      const difference = getBearing(start, end) - degrees * RADIANS;
      near(Math.sin(difference), 0, 1e-9, `bearing from (${longitude}, ${latitude})`);
    }
  }
});

test('getDestination: known positions', () => {
  const quarter = (Math.PI / 2) * EARTH_RADIUS;
  const east = getDestination({longitude: 10, latitude: 0}, 90 * RADIANS, quarter);
  near(east.longitude, 100, 1e-9, 'longitude');
  near(east.latitude, 0, 1e-9, 'latitude');
  near(getDestination({longitude: 10, latitude: 0}, 0, quarter).latitude, 90, 1e-6, 'pole');
  // A negative distance goes the opposite way.
  near(getDestination({longitude: 10, latitude: 0}, 0, -quarter / 3).latitude, -30, 1e-9, 'south');
});

test('unwrapLongitude gives the longitude that is nearest to another one', () => {
  for (const [longitude, other, expected] of [
    [-179, 179, 181],
    [179, -179, -181],
    [-170, 370, 550],
    [12.3, 45.6, 12.3]
  ]) {
    assert.equal(unwrapLongitude(longitude, other), expected, `${longitude} near ${other}`);
  }
});

test('getDirection uses the axes of the deck.gl globe', () => {
  const directions = [
    [0, 0, [0, -1, 0]],
    [90, 0, [1, 0, 0]],
    [-90, 0, [-1, 0, 0]],
    [45, 90, [0, 0, 1]]
  ];
  for (const [longitude, latitude, expected] of directions) {
    const actual = getDirection(longitude, latitude);
    for (const i of [0, 1, 2]) near(actual[i], expected[i], 1e-12, `(${longitude}, ${latitude})`);
  }
});

// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors

import {expect, test} from 'vitest';
import {
  SOLAR_RADIUS_METERS,
  carringtonToStonyhurst,
  getSolarAngularRadius,
  heliocentricToHeliographic,
  heliocentricToHelioprojective,
  heliographicToHeliocentric,
  helioprojectiveToHeliocentric,
  isOnVisibleSide,
  stonyhurstToCarrington
} from '../../src/celestial';

/** An observer at 1 au on the solar equator, in the Sun-Earth line. */
const EARTH = {latitude: 0, longitude: 0, distance: 1.495978707e11};
/** An observer at 1 au, 7.25 degrees north of the solar equator, with L0 of 100 degrees. */
const TILTED = {latitude: 7.25, longitude: 0, distance: 1.495978707e11, carringtonLongitude: 100};

test('disk centre and the west limb', () => {
  expect(heliographicToHeliocentric(0, 0, EARTH)).toEqual([0, 0, SOLAR_RADIUS_METERS]);
  const [x, y] = heliographicToHeliocentric(90, 0, EARTH);
  expect(x).toBeCloseTo(SOLAR_RADIUS_METERS, 0);
  expect(y).toBeCloseTo(0, 6);
  // 1 au: angular radius 959.2 arcsec (± 0.2)
  expect(Math.abs(getSolarAngularRadius(EARTH.distance) - 959.2)).toBeLessThan(0.2);
});

test('round trip heliographic -> helioprojective -> heliographic', () => {
  for (const [lon, lat] of [
    [0, 0],
    [-60, 30],
    [45, -70],
    [80, 5]
  ]) {
    const point = heliographicToHeliocentric(lon, lat, TILTED);
    const theta = heliocentricToHelioprojective(point, TILTED);
    const back = heliocentricToHeliographic(helioprojectiveToHeliocentric(theta, TILTED)!, TILTED);
    expect(back[0]).toBeCloseTo(lon, 9);
    expect(back[1]).toBeCloseTo(lat, 9);
  }
});

test('B0 tilts the north pole toward the observer', () => {
  const pole = heliographicToHeliocentric(0, 90, TILTED);
  expect(isOnVisibleSide(pole, TILTED)).toBe(true);
  expect(isOnVisibleSide(heliographicToHeliocentric(0, -90, TILTED), TILTED)).toBe(false);
});

test('exact limb: z = R^2 / D', () => {
  const limbLon = (Math.acos(SOLAR_RADIUS_METERS / EARTH.distance) * 180) / Math.PI;
  expect(isOnVisibleSide(heliographicToHeliocentric(limbLon - 1e-6, 0, EARTH), EARTH)).toBe(true);
  expect(isOnVisibleSide(heliographicToHeliocentric(90, 0, EARTH), EARTH)).toBe(false);
});

test('rays inside and outside the limb', () => {
  const r = getSolarAngularRadius(EARTH.distance);
  expect(helioprojectiveToHeliocentric([r * 0.999, 0], EARTH)).not.toBeNull();
  expect(helioprojectiveToHeliocentric([r * 1.001, 0], EARTH)).toBeNull();
});

test('a ray at the exact limb meets the Sun', () => {
  for (const distance of [1.495978707e11, 1.4759e11, 1.52e11, 8e9]) {
    const observer = {latitude: 0, longitude: 0, distance};
    const r = getSolarAngularRadius(distance);
    for (const theta of [
      [r, 0],
      [0, r],
      [-r, 0],
      [0, -r]
    ] as const) {
      const point = helioprojectiveToHeliocentric(theta, observer);
      expect(point).not.toBeNull();
      // The tangent point is on the sphere, at the limb depth z = R² / D.
      expect(Math.hypot(...point!) / SOLAR_RADIUS_METERS).toBeCloseTo(1, 9);
      expect(point![2] / ((SOLAR_RADIUS_METERS * SOLAR_RADIUS_METERS) / distance)).toBeCloseTo(
        1,
        6
      );
    }
    // A ray only 1e-6 outside the limb still misses.
    expect(helioprojectiveToHeliocentric([r * 1.000001, 0], observer)).toBeNull();
  }
});

test('longitudes wrap and poles give longitude 0', () => {
  expect(
    heliocentricToHeliographic(heliographicToHeliocentric(370, 10, EARTH), EARTH)[0]
  ).toBeCloseTo(10, 9);
  expect(
    heliocentricToHeliographic(heliographicToHeliocentric(-190, 10, EARTH), EARTH)[0]
  ).toBeCloseTo(170, 9);
  expect(heliocentricToHeliographic(heliographicToHeliocentric(33, 90, EARTH), EARTH)[0]).toBe(0);
  expect(stonyhurstToCarrington(-150, TILTED)).toBeCloseTo(310, 9);
  expect(carringtonToStonyhurst(310, TILTED)).toBeCloseTo(-150, 9);
  expect(() => stonyhurstToCarrington(0, EARTH)).toThrow(RangeError);
});

test('bad inputs throw', () => {
  expect(() => heliographicToHeliocentric(0, 0, {...EARTH, distance: SOLAR_RADIUS_METERS})).toThrow(
    RangeError
  );
  expect(() => heliographicToHeliocentric(NaN, 0, EARTH)).toThrow(RangeError);
  expect(() => getSolarAngularRadius(1e11, -1)).toThrow(RangeError);
});

test('Stonyhurst longitude is in (-180, 180]', () => {
  expect(heliocentricToHeliographic([0, 0, -SOLAR_RADIUS_METERS], EARTH)[0]).toBe(180);
  expect(carringtonToStonyhurst(280, TILTED)).toBe(180);
});

test('invalid observers and points throw', () => {
  expect(() => heliocentricToHelioprojective([0, 0, 0], {...EARTH, distance: -1})).toThrow(
    RangeError
  );
  expect(() => isOnVisibleSide([NaN, NaN, 7e8], EARTH)).toThrow(RangeError);
  expect(() => isOnVisibleSide([0, Infinity, 7e8], EARTH)).toThrow(RangeError);
});

/** An observer at Stonyhurst longitude 12 degrees on the solar equator. */
const OFFSET = {latitude: 0, longitude: 12, distance: 1.495978707e11};

test('observer longitude: sign of the longitude offset', () => {
  const centre = heliographicToHeliocentric(12, 0, OFFSET);
  expect(centre[0]).toBeCloseTo(0, 3);
  expect(centre[1]).toBeCloseTo(0, 3);
  expect(centre[2]).toBeCloseTo(SOLAR_RADIUS_METERS, 3);
  expect(heliographicToHeliocentric(22, 0, OFFSET)[0]).toBeGreaterThan(0);
  const point = heliographicToHeliocentric(22, 0, OFFSET);
  const theta = heliocentricToHelioprojective(point, OFFSET);
  const back = heliocentricToHeliographic(helioprojectiveToHeliocentric(theta, OFFSET)!, OFFSET);
  expect(back[0]).toBeCloseTo(22, 9);
});

test('observer longitude: Stonyhurst to Carrington offset', () => {
  const observer = {...OFFSET, carringtonLongitude: 50};
  expect(stonyhurstToCarrington(12, observer)).toBeCloseTo(50, 9);
  expect(carringtonToStonyhurst(50, observer)).toBeCloseTo(12, 9);
});

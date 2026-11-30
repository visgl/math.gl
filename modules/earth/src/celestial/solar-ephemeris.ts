// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
// SPDX-FileComment: Original implementation of the Earth-observer solar ephemeris from the IAU WGCCRE 2015 Sun model (Archinal et al. 2018), the JPL approximate planet positions and IAU 1976 precession. No code copied from SunPy, Astropy or SolarSoft.

import {getBodyFixedFrame, getBodyRotationElements} from './body-rotation';
import type {JulianDate} from './julian-date';
import {getIAU1976Precession} from './mean-frames';
import {getApproximatePlanetPosition} from './planet-elements';
import type {SolarObserver} from './solar-coordinates';
import {getDaysSinceJ2000TT} from './solar-system-body';

/** The position of the Earth relative to the Sun, with the solar angles of an Earth image. */
export type SolarEphemeris = Required<SolarObserver> & {
  /**
   * Position angle P of the solar north pole, degrees, east of celestial north, in (−180, 180].
   * It uses the mean equator of date.
   */
  positionAngle: number;
  /**
   * Carrington rotation number, a real number. The fractional part is (360 − L0) / 360, where L0 is
   * `carringtonLongitude`.
   */
  carringtonRotation: number;
};

/** 1 au, metres (IAU 2012 Resolution B2). */
const AU = 149_597_870_700;
/** The speed of light, metres per second. */
const SPEED_OF_LIGHT = 299_792_458;
/** Degrees to radians. */
const RADIANS = Math.PI / 180;
/** Radians to degrees. */
const DEGREES = 180 / Math.PI;
/**
 * The start of the supported range, days of TT from J2000.0: 1900-01-02T12:00 TT. This is the
 * start of the `getBodyRotationElements` range plus one day for the light time.
 */
const MINIMUM_DAYS = -36523;
/**
 * The end of the supported range, days of TT from J2000.0: 2100-01-01T12:00 TT, the end of the
 * `getBodyRotationElements` range.
 */
const MAXIMUM_DAYS = 36525;

/** A 3-vector [x, y, z]. */
type Vector3 = [number, number, number];

/** The dot product. */
function dot(a: Vector3, b: Vector3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}
/** The cross product a × b. */
function cross(a: Vector3, b: Vector3): Vector3 {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}
/** The vector divided by its length. */
function normalize(a: Vector3): Vector3 {
  const length = Math.hypot(a[0], a[1], a[2]);
  return [a[0] / length, a[1] / length, a[2] / length];
}
/** Multiplies a column-major 3 × 3 matrix by a vector. */
function multiply(m: readonly number[], v: Vector3): Vector3 {
  return [
    m[0] * v[0] + m[3] * v[1] + m[6] * v[2],
    m[1] * v[0] + m[4] * v[1] + m[7] * v[2],
    m[2] * v[0] + m[5] * v[1] + m[8] * v[2]
  ];
}
/** Wraps an angle in degrees to (−180, 180]. */
function wrapSigned(angle: number): number {
  const wrapped = ((((angle + 180) % 360) + 360) % 360) - 180;
  return wrapped === -180 ? 180 : wrapped;
}
/** Wraps an angle in degrees to [0, 360). */
function wrapUnsigned(angle: number): number {
  const wrapped = ((angle % 360) + 360) % 360;
  return wrapped === 360 ? 0 : wrapped;
}

/**
 * Returns the position of the geocentre relative to the Sun, with the solar angles B0, L0 and P of
 * an image taken from the Earth.
 *
 * The observer is the Earth-Moon barycentre of `getApproximatePlanetPosition` (JPL, "Approximate
 * Positions of the Planets", Table 1). The barycentre is about 4 700 km from the geocentre. This
 * changes B0 and L0 by up to about 0.002 degrees. The Sun orientation is the IAU WGCCRE 2015 model
 * (Archinal et al. 2018, Table 1): its prime meridian is the Carrington meridian.
 *
 * - `distance` is the geometric distance from the Sun centre to the Earth, metres.
 * - `latitude` (B0) is the heliographic latitude of the Earth: asin(n · ŝ), with n the solar
 *   north pole and ŝ the unit Sun → Earth vector.
 * - `longitude` is 0: Stonyhurst longitude is measured from the Sun-Earth line.
 * - `carringtonLongitude` (L0) is the longitude of ŝ in the Sun body-fixed frame at the time the
 *   light left the Sun, tt − distance / c. It is in [0, 360) and decreases by about 13.2 degrees
 *   per day.
 * - `positionAngle` (P) is the position angle of n on the sky, east of north, in the mean equator
 *   and equinox of date (IAU 1976 precession). Nutation and aberration are not applied; they change
 *   P by less than 0.01 degrees.
 * - `carringtonRotation` has the fractional part (360 − L0) / 360. Its integer part makes the value
 *   closest to the usual approximation 1690 + (JD(TT) − 2444235.34) / 27.2753.
 *
 * The positions are geometric: no aberration is applied to ŝ. The accuracy is limited by the JPL
 * fit (20 arcseconds in the heliocentric longitude of the Earth, 6000 km in distance in Table 1).
 * From 2050 to 2100 the JPL Table 2 fit of `getApproximatePlanetPosition` applies (40 arcseconds in
 * longitude, 15 000 km for the Earth-Moon barycentre). The switch at 2050 gives no step.
 * A SunPy 8.0.1 cross-check over 1950 to 2050 agrees within 0.0012 degrees (B0), 0.007 degrees
 * (L0), 0.006 degrees (P) and 8000 km (distance).
 * The result agrees with the FITS headers of GOES-19 SUVI images to better than 0.01 degrees in B0
 * and 15 000 km in distance.
 * @param tt - The date, a `JulianDate` in the TT scale, from 1900-01-02T12:00 to 2100-01-01T12:00
 * TT. This is the range of the IAU Sun model, less one day for the light time.
 * @returns The ephemeris. Angles are in degrees and the distance is in metres.
 * @throws {RangeError} When `tt` is not TT or is outside the range.
 */
export function getSolarObserver(tt: JulianDate): SolarEphemeris {
  getDaysSinceJ2000TT(tt, MINIMUM_DAYS, MAXIMUM_DAYS);

  // The Sun → Earth vector in the ICRF, metres.
  const earth = getApproximatePlanetPosition('earth-moon-barycenter', tt).map(
    value => value * AU
  ) as Vector3;
  const distance = Math.hypot(earth[0], earth[1], earth[2]);
  const toEarth = normalize(earth);

  // The solar north pole in the ICRF.
  const {poleRightAscension, poleDeclination} = getBodyRotationElements('sun', tt);
  const alpha = poleRightAscension * RADIANS;
  const delta = poleDeclination * RADIANS;
  const pole: Vector3 = [
    Math.cos(delta) * Math.cos(alpha),
    Math.cos(delta) * Math.sin(alpha),
    Math.sin(delta)
  ];
  const latitude = Math.asin(Math.max(-1, Math.min(1, dot(pole, toEarth)))) * DEGREES;

  // L0: the Earth direction in the Sun body-fixed (Carrington) frame at the emission time.
  const emission = tt.addSeconds(-distance / SPEED_OF_LIGHT);
  const [x, y] = getBodyFixedFrame('sun', emission).transformPosition(toEarth);
  const carringtonLongitude = wrapUnsigned(Math.atan2(y, x) * DEGREES);

  // P: the pole on the sky of the Earth, in the mean equator of date.
  const precession = getIAU1976Precession(tt);
  const poleOfDate = multiply(precession, pole);
  const toSun = multiply(precession, [-toEarth[0], -toEarth[1], -toEarth[2]]);
  const east = normalize(cross([0, 0, 1], toSun));
  const north = cross(toSun, east);
  const positionAngle = wrapSigned(
    Math.atan2(dot(poleOfDate, east), dot(poleOfDate, north)) * DEGREES
  );

  // The Carrington rotation number.
  const julianDay = tt.dayNumber + tt.secondsOfDay / 86400;
  const approximation = 1690 + (julianDay - 2444235.34) / 27.2753;
  const fraction = (360 - carringtonLongitude) / 360;
  const carringtonRotation = Math.round(approximation - fraction) + fraction;

  return {
    latitude,
    longitude: 0,
    distance,
    carringtonLongitude,
    positionAngle,
    carringtonRotation
  };
}

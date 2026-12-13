// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors

import {checkFiniteAt, checkLength} from './cast-checks';

/** Rotation rate of the Earth, rad/s. */
const EARTH_ROTATION_RATE = 7.292115e-5;
/** Radius of the sphere used for the distance between two positions, m. */
const SPHERE_RADIUS = 6371000;
/** Smallest accepted absolute mid latitude, degrees. The Coriolis parameter tends to 0 below it. */
const MIN_MID_LATITUDE = 1;
/** Distance below which two positions are the same point, m. */
const MIN_DISTANCE = 1e-3;
/** Degrees to radians. */
const RADIANS = Math.PI / 180;

/** Result of {@link getGeostrophicVelocity}. */
export type GeostrophicVelocity = {
  /** Velocity normal to the section at each level, m/s. */
  velocity: Float64Array;
  /** Longitude of the mid point, degrees, in (-180, 180]. */
  midLongitude: number;
  /** Latitude of the mid point, degrees. */
  midLatitude: number;
};

/**
 * Checks a `[longitude, latitude]` position.
 * @param name - Name of the argument, for the message.
 * @param position - The position, degrees.
 * @throws {RangeError} When a value is not finite, or the latitude is outside ±90.
 */
function checkPosition(name: string, position: Readonly<[number, number]>): void {
  checkFiniteAt(name, position[0], 0);
  checkFiniteAt(name, position[1], 1);
  if (Math.abs(position[1]) > 90) {
    throw new RangeError(`${name} latitude must be within ±90 degrees, got ${position[1]}`);
  }
}

/**
 * Returns the Coriolis parameter f = 2 Ω sin(latitude).
 * @param latitude - Latitude, degrees.
 * @returns The Coriolis parameter, 1/s.
 */
function getCoriolisParameter(latitude: number): number {
  return 2 * EARTH_ROTATION_RATE * Math.sin(latitude * RADIANS);
}

/**
 * Returns the haversine distance between two positions on a sphere.
 * @param longitudeA - Longitude of the first position, degrees.
 * @param latitudeA - Latitude of the first position, degrees.
 * @param longitudeB - Longitude of the second position, degrees, within 180 degrees of A.
 * @param latitudeB - Latitude of the second position, degrees.
 * @returns The distance, m, on a sphere of radius 6 371 000 m.
 */
function getDistance(
  longitudeA: number,
  latitudeA: number,
  longitudeB: number,
  latitudeB: number
): number {
  const halfLatitude = Math.sin(((latitudeB - latitudeA) * RADIANS) / 2);
  const halfLongitude = Math.sin(((longitudeB - longitudeA) * RADIANS) / 2);
  const a =
    halfLatitude * halfLatitude +
    Math.cos(latitudeA * RADIANS) * Math.cos(latitudeB * RADIANS) * halfLongitude * halfLongitude;
  return 2 * SPHERE_RADIUS * Math.asin(Math.min(1, Math.sqrt(a)));
}

/**
 * Geostrophic velocity between two casts from their dynamic height anomalies
 * (the standard geostrophic relation of the TEOS-10 manual; the MATLAB GSW function is `gsw_geostrophic_velocity`).
 *
 * velocity = (ψ_B − ψ_A) / (f · d), where ψ is the dynamic height anomaly (geostrophic
 * streamfunction, m²/s²), f = 2 Ω sin(mid latitude) with Ω = 7.292115e-5 rad/s, and d is the
 * great-circle (haversine) distance on a sphere of radius 6 371 000 m. There is no pressure
 * correction to the distance.
 *
 * The velocity is relative to the velocity at the `referencePressure` of the two dynamic
 * height anomalies. It is an absolute velocity only if the geostrophic flow at that pressure
 * is zero (a level of no motion).
 *
 * Sign: the velocity is normal to the section. It is positive to the left of the direction
 * from position A to position B in the Northern Hemisphere (high ψ on the right of the flow
 * there), and the sign of f reverses it in the Southern Hemisphere.
 *
 * Both arrays must have at least 2 levels and be on the same pressure grid, for example the output of
 * `getDynamicHeightAnomaly` for two casts on one grid.
 *
 * @param dynamicHeightAnomalyA - Dynamic height anomaly of cast A at each level, m²/s².
 * @param dynamicHeightAnomalyB - Dynamic height anomaly of cast B at each level, m²/s².
 * @param positionA - `[longitude, latitude]` of cast A, degrees.
 * @param positionB - `[longitude, latitude]` of cast B, degrees.
 * @returns The velocity at each level, m/s, and the mid point of the two positions. The mid
 *   latitude is the mean latitude. The mid longitude is the mean after B is unwrapped to
 *   within 180° of A, normalized to (−180, 180]. A longitude difference of exactly 180°
 *   unwraps B westward.
 * @throws {RangeError} When the arrays differ in length or have a non-finite value (the
 *   message names the index), the arrays have fewer than 2 levels, a position is not finite or has a latitude beyond ±90, the
 *   positions are closer than 1 mm (the same point, including the same pole or
 *   longitudes 360° apart), or the absolute mid latitude is below 1°.
 */
export function getGeostrophicVelocity(
  dynamicHeightAnomalyA: ArrayLike<number>,
  dynamicHeightAnomalyB: ArrayLike<number>,
  positionA: Readonly<[number, number]>,
  positionB: Readonly<[number, number]>
): GeostrophicVelocity {
  const levels = dynamicHeightAnomalyA.length;
  if (levels < 2) {
    throw new RangeError(`dynamicHeightAnomalyA must have at least 2 levels, got ${levels}`);
  }
  checkLength('dynamicHeightAnomalyB', dynamicHeightAnomalyB, levels);
  for (let index = 0; index < levels; index++) {
    checkFiniteAt('dynamicHeightAnomalyA', dynamicHeightAnomalyA[index], index);
    checkFiniteAt('dynamicHeightAnomalyB', dynamicHeightAnomalyB[index], index);
  }
  checkPosition('positionA', positionA);
  checkPosition('positionB', positionB);

  const [longitudeA, latitudeA] = positionA;
  let longitudeB = positionB[0];
  longitudeB -= 360 * Math.round((longitudeB - longitudeA) / 360);
  const midLatitude = (latitudeA + positionB[1]) / 2;
  if (Math.abs(midLatitude) < MIN_MID_LATITUDE) {
    throw new RangeError(
      `the absolute mid latitude must be at least ${MIN_MID_LATITUDE} degree, got ${midLatitude}`
    );
  }
  const distance = getDistance(longitudeA, latitudeA, longitudeB, positionB[1]);
  if (!(distance >= MIN_DISTANCE)) {
    throw new RangeError('positionA and positionB must be different points (closer than 1 mm)');
  }
  let midLongitude = (longitudeA + longitudeB) / 2;
  midLongitude -= 360 * Math.ceil((midLongitude - 180) / 360);

  const scale = getCoriolisParameter(midLatitude) * distance;
  const velocity = new Float64Array(levels);
  for (let index = 0; index < levels; index++) {
    velocity[index] = (dynamicHeightAnomalyB[index] - dynamicHeightAnomalyA[index]) / scale;
  }
  return {velocity, midLongitude, midLatitude};
}

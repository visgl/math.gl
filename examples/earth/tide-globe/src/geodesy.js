// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
//
// Great circles on a sphere.

/**
 * A position in degrees.
 * @typedef {{longitude: number, latitude: number}} Position
 */

/** Mean radius of the Earth, m. */
export const EARTH_RADIUS = 6371008.8;
/** Radius of the deck.gl globe, m. */
export const GLOBE_RADIUS = 6370972;
/** Degrees to radians. */
const RADIANS = Math.PI / 180;

/** Move a longitude to the interval from −180° to 180°. */
export function normalizeLongitude(longitude) {
  return ((((longitude + 180) % 360) + 360) % 360) - 180;
}

/** Return the longitude that is nearest to another one. It can be outside −180° to 180°. */
export function unwrapLongitude(longitude, other) {
  return longitude + 360 * Math.round((other - longitude) / 360);
}

/**
 * Return the position at the end of a great-circle path.
 * @param {Position} start
 * @param {number} bearing - Direction at the start, radians clockwise from north.
 * @param {number} distance - Length of the path, m. A negative value goes the opposite way.
 * @returns {Position}
 */
export function getDestination({longitude, latitude}, bearing, distance) {
  const angle = distance / EARTH_RADIUS;
  const phi = latitude * RADIANS;
  const north = Math.cos(phi) * Math.sin(angle) * Math.cos(bearing);
  const sine = Math.sin(phi) * Math.cos(angle) + north;
  const y = Math.sin(bearing) * Math.sin(angle) * Math.cos(phi);
  const x = Math.cos(angle) - Math.sin(phi) * sine;
  return {
    longitude: normalizeLongitude(longitude + Math.atan2(y, x) / RADIANS),
    latitude: Math.asin(Math.min(1, Math.max(-1, sine))) / RADIANS
  };
}

/**
 * Return the length of the great-circle path between two positions, m.
 * @param {Position} start
 * @param {Position} end
 */
export function getDistance(start, end) {
  const a = getDirection(start.longitude, start.latitude);
  const b = getDirection(end.longitude, end.latitude);
  // The chord keeps full precision for short distances.
  const chord = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  return 2 * EARTH_RADIUS * Math.asin(Math.min(1, chord / 2));
}

/**
 * Return the direction of the great-circle path at its start, radians clockwise from north.
 * @param {Position} start
 * @param {Position} end
 */
export function getBearing(start, end) {
  const phi1 = start.latitude * RADIANS;
  const phi2 = end.latitude * RADIANS;
  const lambda = (end.longitude - start.longitude) * RADIANS;
  return Math.atan2(
    Math.sin(lambda) * Math.cos(phi2),
    Math.cos(phi1) * Math.sin(phi2) - Math.sin(phi1) * Math.cos(phi2) * Math.cos(lambda)
  );
}

/**
 * Return the unit vector from the center of the Earth to a position.
 *
 * The axes are the axes of the deck.gl globe: x goes to 90° E, y goes to 180°, z goes to the
 * North Pole.
 * @param {number} longitude - Degrees.
 * @param {number} latitude - Degrees.
 * @returns {[number, number, number]}
 */
export function getDirection(longitude, latitude) {
  const lambda = longitude * RADIANS;
  const phi = latitude * RADIANS;
  return [Math.sin(lambda) * Math.cos(phi), -Math.cos(lambda) * Math.cos(phi), Math.sin(phi)];
}

/** Return the cross product of two vectors. */
export function cross(a, b) {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

/** Return the dot product of two vectors. */
export function dot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

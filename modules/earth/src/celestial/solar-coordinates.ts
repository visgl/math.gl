// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
// SPDX-FileComment: Original implementation from Thompson (2006), A&A 449, 791, Sections 3 to 7. No code copied from SunPy, Astropy or SolarSoft.

/** The nominal solar radius, metres (IAU 2015 Resolution B3). */
export const SOLAR_RADIUS_METERS = 695_700_000;

/**
 * The position of an observer relative to the Sun, as the FITS keywords of a solar image give it.
 *
 * Angles are in degrees and distances are in metres.
 */
export type SolarObserver = {
  /** Heliographic latitude of the observer, B0, degrees (FITS `HGLT_OBS`). */
  latitude: number;
  /** Stonyhurst longitude of the observer, degrees: 0 for an Earth observer (FITS `HGLN_OBS`). */
  longitude: number;
  /** Distance from the centre of the Sun, metres (FITS `DSUN_OBS`). */
  distance: number;
  /** Carrington longitude of the observer, L0, degrees (FITS `CRLN_OBS`). Carrington functions only. */
  carringtonLongitude?: number;
};

/** Degrees to radians. */
const RADIANS = Math.PI / 180;
/** Radians to degrees. */
const DEGREES = 180 / Math.PI;
/** Radians to arcseconds. */
const ARCSECONDS = (180 * 3600) / Math.PI;
/**
 * Largest negative ray–sphere discriminant, as a fraction of R², that counts as roundoff at the
 * limb. The two terms of the discriminant are both about R², so their difference has an error of a
 * few `Number.EPSILON` × R². A ray 1e-6 outside the limb gives about −2e-6 R², far beyond this.
 */
const LIMB_TOLERANCE = 64 * Number.EPSILON;

/**
 * Checks that a value is a finite number.
 * @param value - The value.
 * @param name - The name for the error message.
 * @throws {RangeError} When `value` is not finite.
 */
function checkFinite(value: number, name: string): void {
  if (!Number.isFinite(value)) {
    throw new RangeError(`${name} must be a finite number`);
  }
}

/**
 * Checks a solar radius and an observer distance.
 * @param distance - The distance from the Sun centre, metres.
 * @param radius - The radius of the sphere, metres.
 * @throws {RangeError} When `radius` is not positive or `distance` is not larger than `radius`.
 */
function checkGeometry(distance: number, radius: number): void {
  checkFinite(distance, 'distance');
  checkFinite(radius, 'radius');
  if (radius <= 0) {
    throw new RangeError('radius must be positive');
  }
  if (distance <= radius) {
    throw new RangeError('distance must be larger than radius');
  }
}

/**
 * Checks an observer and a radius.
 * @param observer - The observer.
 * @param radius - The radius of the sphere, metres.
 * @throws {RangeError} When a value is not finite or the observer is inside the sphere.
 */
function checkObserver(observer: SolarObserver, radius: number): void {
  checkFinite(observer.latitude, 'observer.latitude');
  checkFinite(observer.longitude, 'observer.longitude');
  checkGeometry(observer.distance, radius);
}

/**
 * Wraps an angle in degrees to (-180, 180].
 * @param angle - The angle, degrees.
 * @returns The wrapped angle, degrees.
 */
function wrapSigned(angle: number): number {
  const wrapped = ((((angle + 180) % 360) + 360) % 360) - 180;
  return wrapped === -180 ? 180 : wrapped;
}

/**
 * Wraps an angle in degrees to [0, 360).
 * @param angle - The angle, degrees.
 * @returns The wrapped angle, degrees.
 */
function wrapUnsigned(angle: number): number {
  const wrapped = ((angle % 360) + 360) % 360;
  return wrapped === 360 ? 0 : wrapped;
}

/**
 * Converts a heliographic Stonyhurst position to heliocentric Cartesian coordinates. See Thompson (2006).
 *
 * The axes are: x is solar west, y is solar north and z points to the observer.
 * The origin is the Sun centre. The observer is at (0, 0, `distance`) in these axes.
 * @param longitude - Stonyhurst longitude, degrees. Any value is accepted; it is wrapped by the trigonometry.
 * @param latitude - Heliographic latitude, degrees.
 * @param observer - The observer.
 * @param radius - Radius of the point from the Sun centre, metres. Default `SOLAR_RADIUS_METERS`.
 * @returns [x, y, z], metres.
 * @throws {RangeError} When an input is not finite, `radius` is not positive, or the observer is not outside the sphere.
 */
export function heliographicToHeliocentric(
  longitude: number,
  latitude: number,
  observer: SolarObserver,
  radius: number = SOLAR_RADIUS_METERS
): [number, number, number] {
  checkFinite(longitude, 'longitude');
  checkFinite(latitude, 'latitude');
  checkObserver(observer, radius);
  const lat = latitude * RADIANS;
  const delta = (longitude - observer.longitude) * RADIANS;
  const b0 = observer.latitude * RADIANS;
  const cosLat = Math.cos(lat);
  return [
    radius * cosLat * Math.sin(delta),
    radius * (Math.sin(lat) * Math.cos(b0) - cosLat * Math.cos(delta) * Math.sin(b0)),
    radius * (Math.sin(lat) * Math.sin(b0) + cosLat * Math.cos(delta) * Math.cos(b0))
  ];
}

/**
 * Converts heliocentric Cartesian coordinates to a heliographic Stonyhurst position. See Thompson (2006).
 *
 * The axes are those of {@link heliographicToHeliocentric}.
 * @param point - [x, y, z], metres.
 * @param observer - The observer.
 * @returns [longitude, latitude, radius]: Stonyhurst longitude in (-180, 180] degrees, latitude in
 * [-90, 90] degrees, and radius in metres. The longitude is 0 at a pole.
 * @throws {RangeError} When an input is not finite or the point is at the Sun centre.
 */
export function heliocentricToHeliographic(
  point: readonly [number, number, number],
  observer: SolarObserver
): [longitude: number, latitude: number, radius: number] {
  const [x, y, z] = point;
  checkFinite(x, 'x');
  checkFinite(y, 'y');
  checkFinite(z, 'z');
  checkFinite(observer.latitude, 'observer.latitude');
  checkFinite(observer.longitude, 'observer.longitude');
  const radius = Math.hypot(x, y, z);
  if (radius === 0) {
    throw new RangeError('point must not be the Sun centre');
  }
  const b0 = observer.latitude * RADIANS;
  const sinLat = Math.max(-1, Math.min(1, (y * Math.cos(b0) + z * Math.sin(b0)) / radius));
  const north = z * Math.cos(b0) - y * Math.sin(b0);
  // Within rounding of a pole the longitude is undefined: use 0.
  const longitude =
    Math.hypot(x, north) <= 1e-12 * radius
      ? 0
      : wrapSigned(observer.longitude + Math.atan2(x, north) * DEGREES);
  return [longitude, Math.asin(sinLat) * DEGREES, radius];
}

/**
 * Projects heliocentric Cartesian coordinates onto the sky of the observer. See Thompson (2006).
 *
 * θx = atan2(x, D − z) is the angle west of the Sun centre and θy = asin(y / d) is the angle north,
 * where D is the observer distance and d is the distance from the observer to the point.
 * @param point - [x, y, z], metres, in the axes of {@link heliographicToHeliocentric}.
 * @param observer - The observer.
 * @returns [thetaX, thetaY], arcseconds.
 * @throws {RangeError} When an input is not finite, the point is at the observer, or
 * `observer.distance` is not larger than `SOLAR_RADIUS_METERS`.
 */
export function heliocentricToHelioprojective(
  point: readonly [number, number, number],
  observer: SolarObserver
): [thetaX: number, thetaY: number] {
  const [x, y, z] = point;
  checkFinite(x, 'x');
  checkFinite(y, 'y');
  checkFinite(z, 'z');
  checkObserver(observer, SOLAR_RADIUS_METERS);
  const depth = observer.distance - z;
  const range = Math.hypot(x, y, depth);
  if (range === 0) {
    throw new RangeError('point must not be at the observer');
  }
  return [Math.atan2(x, depth) * ARCSECONDS, Math.asin(y / range) * ARCSECONDS];
}

/**
 * Finds where a line of sight meets the Sun. See Thompson (2006).
 *
 * The result is the intersection nearer to the observer, which is on the visible side.
 * @param theta - [thetaX, thetaY], arcseconds: west and north of the Sun centre.
 * @param observer - The observer.
 * @param radius - Radius of the sphere, metres. Default `SOLAR_RADIUS_METERS`.
 * @returns [x, y, z], metres, in the axes of {@link heliographicToHeliocentric}, or `null` when the
 * ray misses the sphere.
 * @throws {RangeError} When an input is not finite, `radius` is not positive, or the observer is not outside the sphere.
 */
export function helioprojectiveToHeliocentric(
  theta: readonly [number, number],
  observer: SolarObserver,
  radius: number = SOLAR_RADIUS_METERS
): [number, number, number] | null {
  checkFinite(theta[0], 'thetaX');
  checkFinite(theta[1], 'thetaY');
  checkGeometry(observer.distance, radius);
  const thetaX = theta[0] / ARCSECONDS;
  const thetaY = theta[1] / ARCSECONDS;
  const distance = observer.distance;
  const cosY = Math.cos(thetaY);
  // Unit vector from the observer: (cosY sinX, sinY, -cosY cosX). |observer + s u| = radius.
  const along = distance * cosY * Math.cos(thetaX);
  // along² − (D² − R²) = R² − D² sin²α, with α the angle from the Sun centre. The second form
  // does not lose precision to cancellation.
  const sinX = Math.sin(thetaX);
  const sinY = Math.sin(thetaY);
  let discriminant =
    radius * radius - distance * distance * (sinY * sinY + cosY * cosY * sinX * sinX);
  if (discriminant < 0) {
    // A ray at the exact limb is tangent, but roundoff can make the discriminant slightly
    // negative. Treat a roundoff-sized value as tangent; reject a ray that misses by more.
    if (discriminant < -LIMB_TOLERANCE * radius * radius) {
      return null;
    }
    discriminant = 0;
  }
  if (along <= 0) {
    return null;
  }
  // The nearer root, in the form that avoids cancellation near the limb.
  const range = (distance * distance - radius * radius) / (along + Math.sqrt(discriminant));
  return [
    range * cosY * Math.sin(thetaX),
    range * Math.sin(thetaY),
    distance - range * cosY * Math.cos(thetaX)
  ];
}

/**
 * Tests whether a point on the sphere is on the side the observer sees.
 *
 * The limb of a sphere of radius R seen from distance D is a circle at z = R² / D (the tangent
 * cone), not at z = 0. A point on the sphere is visible when z ≥ R² / D.
 * @param point - [x, y, z], metres, on the sphere, in the axes of {@link heliographicToHeliocentric}.
 * @param observer - The observer.
 * @param radius - Radius of the sphere, metres. Default `SOLAR_RADIUS_METERS`.
 * @returns `true` when the point is on the visible side, including the limb.
 * @throws {RangeError} When an input is not finite, `radius` is not positive, or the observer is not outside the sphere.
 */
export function isOnVisibleSide(
  point: readonly [number, number, number],
  observer: SolarObserver,
  radius: number = SOLAR_RADIUS_METERS
): boolean {
  checkFinite(point[0], 'x');
  checkFinite(point[1], 'y');
  checkFinite(point[2], 'z');
  checkGeometry(observer.distance, radius);
  return point[2] >= (radius * radius) / observer.distance;
}

/**
 * Returns the angular radius of the Sun, asin(R / D) (Thompson 2006).
 * @param distance - The distance of the observer from the Sun centre, metres.
 * @param radius - The radius, metres. Default `SOLAR_RADIUS_METERS`.
 * @returns The angular radius, arcseconds.
 * @throws {RangeError} When `radius` is not positive or `distance` is not larger than `radius`.
 */
export function getSolarAngularRadius(
  distance: number,
  radius: number = SOLAR_RADIUS_METERS
): number {
  checkGeometry(distance, radius);
  return Math.asin(radius / distance) * ARCSECONDS;
}

/**
 * Returns the offset L0 − HGLN_OBS between the Carrington and Stonyhurst longitudes.
 * @param observer - The observer.
 * @returns The offset, degrees.
 * @throws {RangeError} When `observer.carringtonLongitude` is absent or the longitudes are not finite.
 */
function getCarringtonOffset(observer: SolarObserver): number {
  if (observer.carringtonLongitude === undefined) {
    throw new RangeError('observer.carringtonLongitude is required');
  }
  checkFinite(observer.carringtonLongitude, 'observer.carringtonLongitude');
  checkFinite(observer.longitude, 'observer.longitude');
  return observer.carringtonLongitude - observer.longitude;
}

/**
 * Converts a Stonyhurst longitude to a Carrington longitude (Thompson 2006).
 *
 * Both are heliographic longitudes: Carrington rotates with the Sun, Stonyhurst is fixed to the
 * Sun-Earth line. The offset is `observer.carringtonLongitude − observer.longitude`.
 * @param longitude - Stonyhurst longitude, degrees.
 * @param observer - The observer, with `carringtonLongitude`.
 * @returns Carrington longitude in [0, 360) degrees.
 * @throws {RangeError} When `carringtonLongitude` is absent or an input is not finite.
 */
export function stonyhurstToCarrington(longitude: number, observer: SolarObserver): number {
  checkFinite(longitude, 'longitude');
  return wrapUnsigned(longitude + getCarringtonOffset(observer));
}

/**
 * Converts a Carrington longitude to a Stonyhurst longitude (Thompson 2006).
 * @param longitude - Carrington longitude, degrees.
 * @param observer - The observer, with `carringtonLongitude`.
 * @returns Stonyhurst longitude in (-180, 180] degrees.
 * @throws {RangeError} When `carringtonLongitude` is absent or an input is not finite.
 */
export function carringtonToStonyhurst(longitude: number, observer: SolarObserver): number {
  checkFinite(longitude, 'longitude');
  return wrapSigned(longitude - getCarringtonOffset(observer));
}

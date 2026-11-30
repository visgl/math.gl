// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors

export {JulianDate} from './julian-date';
export type {CelestialTimeScale, UnixTimeUnit} from './julian-date';
export {CelestialFrameTransform} from './frame-transform';
export type {
  CelestialFrameTransformOptions,
  CartesianState,
  TransformedState
} from './frame-transform';
export {
  getMeanSiderealAngle,
  getIAU1976Precession,
  getMeanEquatorialToLocalRotation
} from './mean-frames';
export {
  SOLAR_SYSTEM_BODIES,
  getBodyRadii,
  getBodyGravitationalParameter
} from './solar-system-body';
export type {SolarSystemBody, BodyRadii} from './solar-system-body';
export {
  ATMOSPHERE_WAVELENGTHS,
  BODIES_WITH_ATMOSPHERE,
  getBodyAtmosphere,
  getRayleighCrossSection
} from './body-atmosphere';
export type {AtmosphereGas, AtmosphereRGB, BodyAtmosphere} from './body-atmosphere';
export {getBodyRotationElements, getBodyFixedFrame} from './body-rotation';
export type {BodyRotationElements} from './body-rotation';
export {getApproximatePlanetPosition} from './planet-elements';
export type {ApproximatePlanet, ApproximatePlanetPositionOptions} from './planet-elements';
export {getBodySunDirection, getBodySubsolarPoint} from './body-lighting';
export {getDiscVisibleFraction, getSunVisibleFraction, getRingTransmission} from './eclipse';
export type {EclipseOccluder, RingOpticalDepthBand} from './eclipse';
export type {BodySurfacePoint} from './body-lighting';
export {
  SOLAR_RADIUS_METERS,
  heliographicToHeliocentric,
  heliocentricToHeliographic,
  heliocentricToHelioprojective,
  helioprojectiveToHeliocentric,
  isOnVisibleSide,
  getSolarAngularRadius,
  stonyhurstToCarrington,
  carringtonToStonyhurst
} from './solar-coordinates';
export type {SolarObserver} from './solar-coordinates';
export {getSolarObserver} from './solar-ephemeris';
export type {SolarEphemeris} from './solar-ephemeris';

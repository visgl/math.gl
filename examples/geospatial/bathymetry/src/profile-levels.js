// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import {
  getAbsoluteSalinity,
  getConservativeTemperature,
  getSeaPressureFromHeight
} from '@math.gl/earth/ocean';

/**
 * Take the standard depths above the seafloor and add an interpolated sample at
 * the seafloor when it falls between two levels.
 * @param {{depths: number[], temperature: number[], practicalSalinity: number[]}} profile
 * @param {number} seafloorDepth - Depth below sea level, in meters.
 * @returns {[number, number, number][]} Depth, in-situ temperature and Practical Salinity.
 */
export function sampleProfileLevels(profile, seafloorDepth) {
  const {depths, temperature, practicalSalinity} = profile;
  const deepest = Math.min(seafloorDepth, depths.at(-1));
  /** Standard-depth samples and, if available, the interpolated seafloor sample. */
  const samples = [];
  for (let i = 0; i < depths.length && depths[i] <= deepest; i++)
    samples.push([depths[i], temperature[i], practicalSalinity[i]]);
  if (samples.length && samples.at(-1)[0] < deepest) {
    const i = samples.length;
    const t = (deepest - depths[i - 1]) / (depths[i] - depths[i - 1]);
    /** Linear interpolation of a profile variable at the seafloor depth. */
    const mix = values => values[i - 1] + t * (values[i] - values[i - 1]);
    samples.push([deepest, mix(temperature), mix(practicalSalinity)]);
  }
  return samples;
}

/**
 * Convert a sampled level to TEOS-10 inputs.
 * @param {[number, number, number]} sample - Depth (m), in-situ temperature (°C) and Practical Salinity.
 * @param {number} latitude - Latitude in degrees.
 */
export function getProfileLevel([depth, temperature, salinity], latitude) {
  const seaPressure = getSeaPressureFromHeight(-depth, latitude);
  const absoluteSalinity = getAbsoluteSalinity(salinity);
  const conservativeTemperature = getConservativeTemperature(
    absoluteSalinity,
    temperature,
    seaPressure
  );
  return {depth, seaPressure, absoluteSalinity, conservativeTemperature};
}

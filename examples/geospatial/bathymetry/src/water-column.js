// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import {
  getBuoyancyFrequencySquared,
  getHeightFromSeaPressure,
  getPotentialDensity,
  getSeawaterDensity
} from '@math.gl/earth/ocean';
import {getProfileLevel, sampleProfileLevels} from './profile-levels.js';

/** Reference depth in meters for the mixed-layer density criterion. */
const REFERENCE_DEPTH = 10;
/** Density increase in kg/m³ at the base of the mixed layer (de Boyer Montégut et al. 2004). */
const DENSITY_THRESHOLD = 0.03;

/**
 * Interpolate the first threshold crossing below 10 m, or return null if none occurs.
 * @param {{depth: number, sigma0: number}[]} levels - Valid levels spanning the reference depth.
 */
function getMixedLayerDepth(levels) {
  const index = levels.findIndex(level => level.depth >= REFERENCE_DEPTH);
  const atOrBelow = levels[index];
  let referenceSigma0 = atOrBelow.sigma0;
  if (atOrBelow.depth > REFERENCE_DEPTH) {
    const above = levels[index - 1];
    const fraction = (REFERENCE_DEPTH - above.depth) / (atOrBelow.depth - above.depth);
    referenceSigma0 = above.sigma0 + fraction * (atOrBelow.sigma0 - above.sigma0);
  }
  const threshold = referenceSigma0 + DENSITY_THRESHOLD;
  let upper = {depth: REFERENCE_DEPTH, sigma0: referenceSigma0};
  for (const lower of levels.slice(index)) {
    if (lower.sigma0 > threshold) {
      const fraction = (threshold - upper.sigma0) / (lower.sigma0 - upper.sigma0);
      return upper.depth + fraction * (lower.depth - upper.depth);
    }
    upper = lower;
  }
  return null;
}

/**
 * Compute potential density anomaly (kg/m³), midpoint buoyancy frequency (cycles/hour),
 * mixed-layer depth and pycnocline depth (m). The pycnocline is null when no
 * midpoint has positive N². Drop samples outside the TEOS-10 domain and return
 * null if fewer than two valid levels remain.
 * @param {Parameters<typeof sampleProfileLevels>[0]} profile
 * @param {{latitude: number, seafloorDepth: number}} options
 */
export function computeWaterColumn(profile, {latitude, seafloorDepth}) {
  const samples = sampleProfileLevels(profile, seafloorDepth);
  /** Valid TEOS-10 levels with potential density anomaly at 0 dbar. */
  const levels = [];
  for (const sample of samples) {
    try {
      const level = getProfileLevel(sample, latitude);
      const {absoluteSalinity, conservativeTemperature, seaPressure} = level;
      // N² checks the funnel at the sample pressure. Sigma0 checks it at 0 dbar.
      getSeawaterDensity(absoluteSalinity, conservativeTemperature, seaPressure);
      const sigma0 = getPotentialDensity(absoluteSalinity, conservativeTemperature) - 1000;
      levels.push({...level, sigma0});
    } catch (error) {
      if (!(error instanceof RangeError)) throw error;
    }
  }
  if (levels.length < 2) return null;

  const {buoyancyFrequencySquared, midPressure} = getBuoyancyFrequencySquared(
    levels.map(level => level.absoluteSalinity),
    levels.map(level => level.conservativeTemperature),
    levels.map(level => level.seaPressure),
    latitude
  );
  /** Buoyancy frequency at pressure midpoints between the valid levels. */
  const midpoints = Array.from(buoyancyFrequencySquared, (nSquared, index) => ({
    depth: -getHeightFromSeaPressure(midPressure[index], latitude),
    seaPressure: midPressure[index],
    nSquared,
    frequencyCph: (Math.sqrt(Math.max(nSquared, 0)) * 3600) / (2 * Math.PI)
  }));
  /** Midpoint with the largest positive N², if present. */
  let pycnocline = null;
  for (const midpoint of midpoints) {
    if (midpoint.nSquared > (pycnocline?.nSquared ?? 0)) pycnocline = midpoint;
  }
  const hasReferenceDepth =
    levels[0].depth <= REFERENCE_DEPTH && levels.at(-1).depth >= REFERENCE_DEPTH;
  return {
    levels,
    midpoints,
    pycnocline,
    hasReferenceDepth,
    mixedLayerDepth: hasReferenceDepth ? getMixedLayerDepth(levels) : null,
    truncated: seafloorDepth > profile.depths.at(-1),
    droppedLevels: samples.length - levels.length
  };
}

// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
//
// The tide height as a sum over constituents:
//
//   h(t) = Σ f·H·cos(a·t + (V0 + u) − κ) = Σ (H·cos κ)·f·cos θ + (H·sin κ)·f·sin θ
//
// with θ = a·t + (V0 + u). The parts H·cos κ and H·sin κ belong to a place, and the factors f·cos θ
// and f·sin θ belong to a time. So the height of a whole map is one small sum for each point.
import {getTidalEquilibriumArgument, getTidalNodeFactor} from '@math.gl/earth/ocean';

/**
 * Name of a tidal constituent.
 * @typedef {import('@math.gl/earth/ocean').TidalConstituentName} Name
 */

/** Degrees to radians. */
const RADIANS = Math.PI / 180;
/** One hour, ms. */
const HOUR = 3600000;
/** One minute, ms. */
const MINUTE = 60000;
/** Steps of the search for high and low water, and its longest duration, ms. */
const SEARCH = {step: 10 * MINUTE, duration: 36 * HOUR};

/** Speeds of the constituents, degrees per hour. */
const SPEEDS = {
  Q1: 13.3986609,
  O1: 13.9430356,
  P1: 14.9589314,
  K1: 15.0410686,
  N2: 28.4397295,
  M2: 28.9841042,
  S2: 30,
  K2: 30.0821373
};

/** Return the speed of a constituent, degrees per hour. */
function getSpeed(name) {
  const speed = SPEEDS[name];
  if (speed === undefined) throw new Error(`No speed for the tidal constituent ${name}`);
  return speed;
}

/**
 * Return the factors f·cos θ and f·sin θ of each constituent.
 * @param {Name[]} names
 * @param {number} time - Unix time, ms. UTC is used as UT1.
 * @param {number} [year] - Year of the corrections f and u. The default is the year of the time, as
 *   in `getTideHeight`. The corrections have a jump at the New Year.
 * @returns {Float64Array} Two factors for each name.
 */
export function getFactors(names, time, year = new Date(time).getUTCFullYear()) {
  const hours = (time - Date.UTC(year, 0, 1)) / HOUR;
  const factors = new Float64Array(2 * names.length);
  for (const [i, name] of names.entries()) {
    const angle = (getSpeed(name) * hours + getTidalEquilibriumArgument(name, year)) * RADIANS;
    const nodeFactor = getTidalNodeFactor(name, year);
    factors[2 * i] = nodeFactor * Math.cos(angle);
    factors[2 * i + 1] = nodeFactor * Math.sin(angle);
  }
  return factors;
}

/**
 * Return the tide height above the mean sea level, m.
 * @param {ArrayLike<number>} parts - H·cos κ and H·sin κ of each constituent, m.
 * @param {ArrayLike<number>} factors - See `getFactors`.
 */
export function getHeight(parts, factors) {
  let height = 0;
  for (let i = 0; i < parts.length; i++) height += parts[i] * factors[i];
  return height;
}

/**
 * Return a height that the tide cannot exceed in the year of a time, m.
 * @param {Name[]} names
 * @param {ArrayLike<number>} parts - H·cos κ and H·sin κ of each constituent, m.
 * @param {number} time - Unix time, ms.
 */
export function getLargestHeight(names, parts, time) {
  const year = new Date(time).getUTCFullYear();
  return names.reduce((sum, name, i) => {
    return sum + getTidalNodeFactor(name, year) * Math.hypot(parts[2 * i], parts[2 * i + 1]);
  }, 0);
}

/**
 * Find the next high or low water.
 * @param {(time: number) => number} getLevel - Tide height at a Unix time in ms.
 * @param {number} start - Unix time, ms. The search uses one step before this time.
 * @returns {{time: number, isHigh: boolean} | null} Null if there is none in 36 hours.
 */
export function findTurn(getLevel, start) {
  const {step, duration} = SEARCH;
  let before = getLevel(start - step);
  let level = getLevel(start);
  for (let time = start; time < start + duration; time += step) {
    const after = getLevel(time + step);
    const isHigh = level > before && level >= after;
    if (isHigh || (level < before && level <= after)) {
      // The top of the parabola through the three levels.
      const offset = (0.5 * (before - after)) / (before - 2 * level + after);
      const turn = time + offset * step;
      if (turn > start) return {time: turn, isHigh};
    }
    [before, level] = [level, after];
  }
  return null;
}

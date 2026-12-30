// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
//
// Tidal constituents for `getTideHeight` of math.gl. The speeds do not come from the example, so a
// comparison of the two sums also checks the speeds of the example.

/**
 * Rates of the mean sun around the Earth, and of the mean longitudes of the Moon, of the Sun and of
 * the lunar perigee, degrees per hour. The last three are rates for a day, divided by 24.
 */
const RATES = [15, 13.17639673 / 24, 0.98564734 / 24, 0.11140353 / 24];

/** Multiples of the rates in the speed of each constituent. */
const MULTIPLES = {
  M2: [2, -2, 2, 0],
  S2: [2, 0, 0, 0],
  N2: [2, -3, 2, 1],
  K2: [2, 0, 2, 0],
  K1: [1, 0, 1, 0],
  O1: [1, -2, 1, 0],
  P1: [1, 0, -1, 0],
  Q1: [1, -3, 1, 1]
};

/** Return the speed of a constituent, degrees per hour. */
export const getAstronomicalSpeed = name =>
  MULTIPLES[name].reduce((sum, multiple, i) => sum + multiple * RATES[i], 0);

/**
 * Return the constituents of a place for `getTideHeight`.
 * @param {string[]} names
 * @param {ArrayLike<number>} parts - H·cos κ and H·sin κ of each constituent, m.
 * @returns {import('@math.gl/earth/ocean').TidalConstituent[]}
 */
export function getConstituents(names, parts) {
  return names.map((name, i) => {
    const [cosine, sine] = [parts[2 * i], parts[2 * i + 1]];
    const phase = (Math.atan2(sine, cosine) * 180) / Math.PI;
    return {
      name,
      amplitude: Math.hypot(cosine, sine),
      phase: phase < 0 ? phase + 360 : phase,
      speed: getAstronomicalSpeed(name)
    };
  });
}

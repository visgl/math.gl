// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors

import {checkCast} from './cast-checks';
import {PASCALS_PER_DECIBAR, STANDARD_OCEAN_SALINITY} from './constants';
import {createPchip} from './pchip';
import {evaluateSpecificVolume} from './specific-volume';

/**
 * Returns the specific volume anomaly δ = v(SA, Θ, p) − v(S_SO, 0 °C, p).
 * @param absoluteSalinity - Absolute Salinity SA, g/kg.
 * @param conservativeTemperature - Conservative Temperature Θ, °C.
 * @param seaPressure - Sea pressure p, dbar.
 * @returns The specific volume anomaly, m³/kg.
 */
function getSpecificVolumeAnomaly(
  absoluteSalinity: number,
  conservativeTemperature: number,
  seaPressure: number
): number {
  return (
    evaluateSpecificVolume(absoluteSalinity, conservativeTemperature, seaPressure).specificVolume -
    evaluateSpecificVolume(STANDARD_OCEAN_SALINITY, 0, seaPressure).specificVolume
  );
}

/**
 * Computes the dynamic height anomaly (geostrophic streamfunction) of a cast, as
 * `gsw_geo_strf_dyn_height` in GSW-C 3.06.16.
 *
 * The value at each level is ψ(p) = ∫ from p to p_ref of δ(SA, Θ, p′) dp′ (TEOS-10 manual,
 * section 3.27, eq. (3.27.1)), with δ the specific volume anomaly relative to S_SO = 35.16504 g/kg
 * and Θ = 0 °C, and pressure in Pa. SA and Θ are interpolated in pressure with a PCHIP
 * (shape-preserving piecewise cubic) through the input levels, onto a grid that holds every input
 * level and the reference pressure. Each grid interval is split into `ceil(Δp)` equal parts, so
 * grid points are at most 1 dbar apart. The trapezoid rule integrates δ on that grid.
 * @param absoluteSalinity - Absolute Salinity SA of each level, g/kg.
 * @param conservativeTemperature - Conservative Temperature Θ of each level, °C.
 * @param seaPressure - Sea pressure of each level, dbar, strictly increasing.
 * @param referencePressure - Reference sea pressure p_ref, dbar, within the cast pressure range.
 * @returns The dynamic height anomaly at each input level, m²/s²; 0 at a level equal to p_ref.
 * @throws {RangeError} When the cast is not valid (the message names the index of the bad
 *   level) or the reference pressure is outside the cast pressure range.
 */
export function getDynamicHeightAnomaly(
  absoluteSalinity: ArrayLike<number>,
  conservativeTemperature: ArrayLike<number>,
  seaPressure: ArrayLike<number>,
  referencePressure: number
): Float64Array {
  const levels = checkCast(absoluteSalinity, conservativeTemperature, seaPressure);
  const top = seaPressure[0];
  const bottom = seaPressure[levels - 1];
  if (!(referencePressure >= top && referencePressure <= bottom)) {
    throw new RangeError(
      `referencePressure must be within the cast pressure range [${top}, ${bottom}] dbar, got ${referencePressure}`
    );
  }
  const pressure = Float64Array.from(seaPressure);
  const salinityAt = createPchip(pressure, Float64Array.from(absoluteSalinity));
  const temperatureAt = createPchip(pressure, Float64Array.from(conservativeTemperature));

  // Knots of the grid: the input levels and the reference pressure, in increasing order.
  const knots: number[] = [];
  for (let index = 0; index < levels; index++) {
    const value = pressure[index];
    if (
      referencePressure > (index > 0 ? pressure[index - 1] : -Infinity) &&
      referencePressure < value
    ) {
      knots.push(referencePressure);
    }
    knots.push(value);
  }

  // Cumulative trapezoid integral of δ dp (Pa) from the top level to each knot.
  const integralAtKnot = new Map<number, number>();
  let integral = 0;
  let previousPressure = knots[0];
  let previousAnomaly = getSpecificVolumeAnomaly(
    salinityAt(previousPressure),
    temperatureAt(previousPressure),
    previousPressure
  );
  integralAtKnot.set(previousPressure, 0);
  for (let k = 1; k < knots.length; k++) {
    const start = knots[k - 1];
    const end = knots[k];
    const parts = Math.ceil(end - start);
    for (let part = 1; part <= parts; part++) {
      const p = part === parts ? end : start + ((end - start) * part) / parts;
      const anomaly = getSpecificVolumeAnomaly(salinityAt(p), temperatureAt(p), p);
      integral += 0.5 * (anomaly + previousAnomaly) * (p - previousPressure) * PASCALS_PER_DECIBAR;
      previousPressure = p;
      previousAnomaly = anomaly;
    }
    integralAtKnot.set(end, integral);
  }

  const referenceIntegral = integralAtKnot.get(referencePressure) as number;
  const result = new Float64Array(levels);
  for (let index = 0; index < levels; index++) {
    result[index] = referenceIntegral - (integralAtKnot.get(pressure[index]) as number);
  }
  return result;
}

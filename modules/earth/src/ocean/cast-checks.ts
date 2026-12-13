// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors

import {checkFunnel} from './seawater-state';

/**
 * Throws a `RangeError` when an array does not have the cast length.
 * @param name - Name of the argument, for the message.
 * @param values - The array to check.
 * @param length - The expected length.
 */
export function checkLength(name: string, values: ArrayLike<number>, length: number): void {
  if (values.length !== length) {
    throw new RangeError(`${name} must have ${length} values, got ${values.length}`);
  }
}

/**
 * Throws a `RangeError` that names the index when a value is not finite.
 * @param name - Name of the argument, for the message.
 * @param value - The value to check.
 * @param index - The level index, for the message.
 */
export function checkFiniteAt(name: string, value: number, index: number): void {
  if (!Number.isFinite(value)) {
    throw new RangeError(`${name} must be a finite number at index ${index}, got ${value}`);
  }
}

/**
 * Validates a cast: equal lengths, at least 2 levels, finite values, strictly increasing
 * pressure and each level in the oceanographic funnel.
 * @param absoluteSalinity - Absolute Salinity SA of each level, g/kg.
 * @param conservativeTemperature - Conservative Temperature Θ of each level, °C.
 * @param seaPressure - Sea pressure of each level, dbar.
 * @returns The number of levels.
 * @throws {RangeError} On the first violation; the message names the index of the bad level.
 */
export function checkCast(
  absoluteSalinity: ArrayLike<number>,
  conservativeTemperature: ArrayLike<number>,
  seaPressure: ArrayLike<number>
): number {
  const levels = absoluteSalinity.length;
  if (levels < 2) {
    throw new RangeError(`absoluteSalinity must have at least 2 levels, got ${levels}`);
  }
  checkLength('conservativeTemperature', conservativeTemperature, levels);
  checkLength('seaPressure', seaPressure, levels);
  for (let index = 0; index < levels; index++) {
    checkFiniteAt('absoluteSalinity', absoluteSalinity[index], index);
    checkFiniteAt('conservativeTemperature', conservativeTemperature[index], index);
    checkFiniteAt('seaPressure', seaPressure[index], index);
    if (index > 0 && !(seaPressure[index] > seaPressure[index - 1])) {
      throw new RangeError(
        `seaPressure must increase strictly; index ${index} has ${seaPressure[index]} after ${seaPressure[index - 1]}`
      );
    }
    try {
      checkFunnel(absoluteSalinity[index], conservativeTemperature[index], seaPressure[index]);
    } catch (error) {
      throw new RangeError(`level at index ${index}: ${(error as Error).message}`);
    }
  }
  return levels;
}

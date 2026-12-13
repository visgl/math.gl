// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import {JulianDate} from '@math.gl/earth/celestial';
import {getTideHeight} from '@math.gl/earth/ocean';

/**
 * NOAA CO-OPS harmonic constants and datums for a reference station.
 * @typedef {object} Station
 * @property {string} id - NOAA station ID.
 * @property {string} name - Station name.
 * @property {number} longitude - Longitude in degrees east.
 * @property {number} latitude - Latitude in degrees north.
 * @property {string} timeZone - IANA time zone for the station.
 * @property {import('@math.gl/earth/ocean').TidalConstituent[]} constituents - Harmonic constants with amplitudes in metres.
 * @property {{MHHW: number, MHW: number, MSL: number, MLW: number, MLLW: number, NAVD88?: number}} datums - Heights in metres on the station datum.
 */

/** Milliseconds in one minute. */
const MILLISECONDS_PER_MINUTE = 60_000;

/**
 * Predict a station's water level in metres above MLLW, treating UTC as UT1.
 * @param {Station} station - Station with harmonic constants and tidal datums.
 * @param {Date} date - Time of the prediction.
 * @returns {number} Predicted water level.
 */
export function getStationLevel(station, date) {
  const {MSL, MLLW} = station.datums;
  return getTideHeight(station.constituents, JulianDate.fromUnixMilliseconds(date, 0, 'UT1'), {
    datumOffset: MSL - MLLW
  });
}

/**
 * Express a water level relative to MSL in units of half the station's tidal range.
 * @param {Station} station - Station whose datums define the scale.
 * @param {number} level - Water level in metres above MLLW.
 * @returns {number} Signed, unclamped fraction of half the station range.
 */
export function getLevelFraction(station, level) {
  const {MSL, MLLW} = station.datums;
  return (level - (MSL - MLLW)) / (getStationRange(station) / 2);
}

/**
 * Return the difference between mean higher high water and mean lower low water.
 * @param {Station} station - Station whose datums define the range.
 * @returns {number} Tidal range in metres.
 */
export function getStationRange(station) {
  const {MHHW, MLLW} = station.datums;
  return MHHW - MLLW;
}

/**
 * Sample water levels in metres above MLLW at regular intervals from the start time.
 * @param {Station} station - Station to predict.
 * @param {Date} start - Time of the first sample.
 * @param {number} [hours=48] - Window duration in hours.
 * @param {number} [stepMinutes=10] - Time between samples in minutes.
 * @returns {{time: Date, level: number}[]} Samples at the start and each complete step in the window.
 */
export function getStationCurve(station, start, hours = 48, stepMinutes = 10) {
  const startTime = start.getTime();
  const step = stepMinutes * MILLISECONDS_PER_MINUTE;
  return Array.from({length: (hours * 60) / stepMinutes + 1}, (_, index) => {
    const time = new Date(startTime + index * step);
    return {time, level: getStationLevel(station, time)};
  });
}

/**
 * Refine interior high and low waters by fitting a parabola through three neighboring samples.
 * @param {{time: Date, level: number}[]} curve - Levels in metres above MLLW in increasing time order.
 * @returns {{time: Date, level: number, type: 'high' | 'low'}[]} Turning points in time order.
 */
export function findTurningPoints(curve) {
  /** @type {{time: Date, level: number, type: 'high' | 'low'}[]} */
  const points = [];
  for (let index = 1; index < curve.length - 1; index++) {
    const previous = curve[index - 1];
    const sample = curve[index];
    const next = curve[index + 1];
    const isHigh = sample.level > previous.level && sample.level >= next.level;
    const isLow = sample.level < previous.level && sample.level <= next.level;
    if (!isHigh && !isLow) continue;

    // Fit the quadratic with the middle sample at time zero.
    const time = sample.time.getTime();
    const before = previous.time.getTime() - time;
    const after = next.time.getTime() - time;
    const leftSlope = (previous.level - sample.level) / before;
    const rightSlope = (next.level - sample.level) / after;
    const quadratic = (rightSlope - leftSlope) / (after - before);
    const linear = leftSlope - quadratic * before;
    const offset = -linear / (2 * quadratic);
    points.push({
      time: new Date(time + Math.round(offset)),
      level: sample.level + (linear * offset) / 2,
      type: isHigh ? 'high' : 'low'
    });
  }
  return points;
}

/**
 * Convert a water level from the station's MLLW datum to NAVD88.
 * @param {Station} station - Station with a published NAVD88 datum.
 * @param {number} level - Water level in metres above MLLW.
 * @returns {number} Water level in metres above NAVD88.
 * @throws {Error} If the station has no NAVD88 datum.
 */
export function getLevelAboveNavd88(station, level) {
  const {MLLW, NAVD88} = station.datums;
  if (NAVD88 === undefined) throw new Error(`${station.id}: missing NAVD88`);
  return level + MLLW - NAVD88;
}

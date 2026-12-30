// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
//
// Short texts for a place, a time and a line.
import {getLength} from './cut.js';
import {findTurn, getFactors, getHeight, getLargestHeight} from './tide-model.js';

/** Step of a duration, minutes. */
const DURATION_STEP = 5;
/** Text for a sea without tidal constants. */
export const NO_DATA = {value: 'No data', detail: 'Sea without tidal constants'};

/**
 * The text for a place.
 * @typedef {{value: string, detail: string}} Readout
 */

/** Return a tide height as text, in steps of 0.1 m. */
export function formatHeight(height) {
  const text = Math.abs(height).toFixed(1);
  if (text === '0.0') return `${text} m`;
  return `${height > 0 ? '+' : '−'}${text} m`;
}

/** Return a duration in ms as hours and minutes. */
export function formatDuration(duration) {
  const total = Math.round(duration / 60000 / DURATION_STEP) * DURATION_STEP;
  const [hours, minutes] = [Math.floor(total / 60), total % 60];
  const parts = [hours > 0 && `${hours} h`, (minutes > 0 || hours === 0) && `${minutes} min`];
  return parts.filter(Boolean).join(' ');
}

/**
 * Describe the tide at a place: the height now, and the next high or low water.
 * @param {import('./tide-model.js').Name[]} names
 * @param {Float32Array | null} parts - Tidal constants of the place. Null: no data.
 * @param {number} time - Unix time, ms.
 * @returns {Readout}
 */
export function describeTide(names, parts, time) {
  if (!parts) return NO_DATA;
  const year = new Date(time).getUTCFullYear();
  /** Return the tide height, m. The corrections of one year have no jump during the search. */
  const getLevel = moment => getHeight(parts, getFactors(names, moment, year));
  const turn = findTurn(getLevel, time);
  const detail = turn
    ? `${turn.isHigh ? 'High' : 'Low'} water in ${formatDuration(turn.time - time)}`
    : 'Almost no tide';
  return {value: formatHeight(getLevel(time)), detail};
}

/**
 * Describe the upper limit of the tidal range of a place.
 * @param {import('./tide-model.js').Name[]} names
 * @param {Float32Array | null} parts - Tidal constants of the place. Null: no data.
 * @param {number} time - Unix time, ms.
 * @returns {Readout}
 */
export function describeRange(names, parts, time) {
  if (!parts) return NO_DATA;
  const range = 2 * getLargestHeight(names, parts, time);
  return {value: `${range.toFixed(1)} m`, detail: 'Upper limit, high to low water'};
}

/**
 * Describe the line of a cut: the next step, or its length.
 * @param {import('./cut.js').Line} line
 */
export function describeLine(line) {
  if (line.length === 0) return 'Click the sea to start';
  if (line.length === 1) return 'Click the next point';
  return `Length: ${Math.round(getLength(line) / 1000)} km`;
}

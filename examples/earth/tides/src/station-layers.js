// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import {ScatterplotLayer, TextLayer} from '@deck.gl/layers';
import {getLevelFraction, getStationLevel, getStationRange} from './tide-model.js';

/** @typedef {import('./tide-model.js').Station} Station */

/** Blue, ivory and orange at low, mean and high water. @type {[number, number, number][]} */
const TIDE_COLORS = [
  [59, 146, 210],
  [249, 246, 239],
  [212, 110, 27]
];

/** Interpolate the tide palette on either side of mean sea level.
 * @param {number} fraction - Signed water level in units of half the station range.
 * @returns {[number, number, number]} RGB bytes for the clamped fraction.
 */
export function getStationColor(fraction) {
  const [low, mean, high] = TIDE_COLORS;
  const endpoint = fraction < 0 ? low : high;
  const weight = Math.min(Math.abs(fraction), 1);
  return [
    Math.round(mean[0] + (endpoint[0] - mean[0]) * weight),
    Math.round(mean[1] + (endpoint[1] - mean[1]) * weight),
    Math.round(mean[2] + (endpoint[2] - mean[2]) * weight)
  ];
}

/** Map a station's MHHW–MLLW range in metres to a marker radius in pixels. */
export function getStationRadius(range) {
  return 4 + 1.6 * range;
}

/** Read the shared geographic anchor for a station's marker and label.
 * @param {Station} station
 * @returns {[number, number]}
 */
function getPosition(station) {
  return [station.longitude, station.latitude];
}

/** Create the pickable station markers and their name labels.
 * @param {Station[]} stations - Stations to show in both layers.
 * @param {Date} time - Prediction time for the marker colors.
 * @param {string | null} selectedId - Station to outline in white.
 * @returns {[ScatterplotLayer<Station>, TextLayer<Station>]}
 */
export function createStationLayers(stations, time, selectedId) {
  return [
    new ScatterplotLayer({
      id: 'stations',
      data: stations,
      pickable: true,
      radiusUnits: 'pixels',
      stroked: true,
      lineWidthUnits: 'pixels',
      getPosition,
      getRadius: station => getStationRadius(getStationRange(station)),
      getFillColor: station =>
        getStationColor(getLevelFraction(station, getStationLevel(station, time))),
      getLineColor: station => (station.id === selectedId ? [255, 255, 255] : [16, 28, 38]),
      getLineWidth: station => (station.id === selectedId ? 2.5 : 1.5),
      updateTriggers: {
        getFillColor: time.getTime(),
        getLineColor: selectedId,
        getLineWidth: selectedId
      }
    }),
    new TextLayer({
      id: 'station-labels',
      data: stations,
      getPosition,
      getText: station => station.name,
      getTextAnchor: 'start',
      getPixelOffset: station => [Math.ceil(getStationRadius(getStationRange(station))) + 6, 0],
      getSize: 13,
      getColor: [249, 246, 239],
      background: true,
      backgroundPadding: [4, 2],
      getBackgroundColor: [16, 28, 38, 225],
      characterSet: 'auto'
    })
  ];
}

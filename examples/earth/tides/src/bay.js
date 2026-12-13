// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors

/** NOAA San Francisco station whose prediction drives the close-up. */
export const BAY_STATION_ID = '9414290';

/**
 * West −122.525 includes the Golden Gate entrance. South 37.785 and east −122.300
 * frame the Bay Bridge and leave out the South Bay. North 37.905 includes
 * Richardson Bay and stops south of San Pablo Bay and Suisun Bay.
 * @type {[number, number, number, number]}
 */
export const BAY_BOUNDS = [-122.525, 37.785, -122.3, 37.905];

/**
 * Enable the close-up at zoom 10 or higher with the view centered in the central bay box.
 * @param {{longitude: number, latitude: number, zoom: number}} viewState
 * @returns {boolean}
 */
export function isBayCloseUp({longitude, latitude, zoom}) {
  const [west, south, east, north] = BAY_BOUNDS;
  return (
    zoom >= 10 && longitude >= west && longitude <= east && latitude >= south && latitude <= north
  );
}

/**
 * Classify one terrain cell using heights in metres above NAVD88.
 * @param {number} height - Terrain height.
 * @param {number} waterLevel - Current station prediction.
 * @param {number} mllw - Mean lower low water.
 * @param {number} mhhw - Mean higher high water.
 * @returns {'wet' | 'intertidal' | 'dry'}
 */
export function classifyCell(height, waterLevel, mllw, mhhw) {
  if (height < waterLevel) return 'wet';
  if (height >= mllw && height <= mhhw) return 'intertidal';
  return 'dry';
}

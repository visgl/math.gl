// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import {EARTH_RADIUS, getBearing, getDestination, getDistance, unwrapLongitude} from './geodesy.js';

/** Radius of the deck.gl globe at zoom level 0, pixels, before the correction for the latitude. */
const GLOBE_PIXELS = 256;
/** Limits of the camera. The nodes of the tide data are 14 km or more apart, so 9 is sufficient. */
const LIMITS = {minZoom: 0, maxZoom: 9, maxPitch: 80};

/**
 * View of a wall: pitch in degrees, turn to the right in radians, and the radius of the view and the
 * distance between the wall and the center as parts of the length.
 */
const LINE_VIEW = {pitch: 55, turn: 0.2, radius: 0.6, lift: 0.12};

/**
 * A view of a part of the globe.
 * @typedef {object} View
 * @property {number} longitude - Degrees.
 * @property {number} latitude - Degrees.
 * @property {number} radius - Radius of the visible circle, m.
 * @property {number} [pitch] - Degrees.
 * @property {number} [bearing] - Degrees.
 */

/**
 * The size of a view, pixels.
 * @typedef {{clientWidth: number, clientHeight: number}} Size
 */

/** Return the radius of the largest circle in a view, pixels. A hidden view counts as one pixel. */
const getPixels = ({clientWidth, clientHeight}) =>
  Math.max(1, Math.min(clientWidth, clientHeight)) / 2;

/**
 * Return the camera for a view.
 * @param {View} view
 * @param {Size} size
 */
export function createCamera(view, size) {
  const {longitude, latitude, radius, pitch = 0, bearing = 0} = view;
  const pixels = getPixels(size);
  const scale = pixels / ((GLOBE_PIXELS * radius) / EARTH_RADIUS);
  // The zoom level of the globe view depends on the latitude, as in Web Mercator.
  const zoom = Math.log2(scale * Math.PI * Math.cos((latitude * Math.PI) / 180));
  return {...LIMITS, longitude, latitude, zoom, pitch, bearing};
}

/**
 * Return a view of the wall on a line. The start of the line is at the left.
 * @param {import('./cut.js').Line} line
 * @returns {View}
 */
export function createLineView(line) {
  const [start, end] = [line[0], line.at(-1)];
  const distance = getDistance(start, end);
  const bearing = getBearing(start, end);
  const middle = getDestination(start, bearing, distance / 2);
  const {pitch, turn, radius, lift} = LINE_VIEW;
  const heading = getBearing(middle, end) - Math.PI / 2 + turn;
  // The wall goes up from the line, so the center of the view is behind the line.
  const center = getDestination(middle, heading, lift * distance);
  return {...center, radius: radius * distance, pitch, bearing: (heading * 180) / Math.PI};
}

/**
 * Return the camera after a change of the size. The same part of the globe stays visible.
 * @param {object} camera - See `createCamera`.
 * @param {Size} last - The size before the change.
 * @param {Size} next
 */
export function resizeCamera(camera, last, next) {
  return {...camera, zoom: camera.zoom + Math.log2(getPixels(next) / getPixels(last))};
}

/** Return the next camera with a longitude that gives the short way around the Earth. */
export function moveCamera(current, next) {
  return {...next, longitude: unwrapLongitude(next.longitude, current.longitude)};
}

// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
//
// Find the place at the pointer.
import {getColumnTop, getTideAltitude} from './cut.js';
import {cross, dot, getDirection, getDistance} from './geodesy.js';

/** Steps to refine a crossing. */
const REFINE_STEPS = 24;

/**
 * A place where a line of sight crosses a wall.
 * @typedef {import('./geodesy.js').Position & {altitude: number}} Hit
 */

/**
 * Return the places where a line of sight crosses the wall on a line, with the first one first.
 * @param {(altitude: number) => ArrayLike<number>} getPlace - Longitude and latitude of the line of
 *   sight at an altitude, degrees.
 * @param {import('./geodesy.js').Position[]} line - Points with great circles between them.
 * @param {{top: number, bottom: number}} limits - Altitudes where the search starts and ends, m.
 * @returns {Hit[]}
 */
export function getWallHits(getPlace, line, {top, bottom}) {
  /** Return the direction from the center of the Earth to the line of sight at an altitude. */
  const getSight = altitude => {
    const [longitude, latitude] = getPlace(altitude);
    return getDirection(longitude, latitude);
  };
  const [first, last] = [getSight(top), getSight(bottom)];
  const points = line.map(({longitude, latitude}) => getDirection(longitude, latitude));
  const hits = [];
  for (const [i, end] of points.slice(1).entries()) {
    const start = points[i];
    // This part of the wall is in a plane through the center of the Earth.
    const normal = cross(start, end);
    const side = dot(normal, first);
    if (side * dot(normal, last) >= 0) continue;
    let [above, below] = [top, bottom];
    for (let step = 0; step < REFINE_STEPS; step++) {
      const middle = (above + below) / 2;
      if (side * dot(normal, getSight(middle)) > 0) above = middle;
      else below = middle;
    }
    const place = getSight(below);
    const isBetween = dot(cross(start, place), normal) >= 0 && dot(cross(place, end), normal) >= 0;
    if (!isBetween) continue;
    const [longitude, latitude] = getPlace(below);
    hits.push({longitude, latitude, altitude: below});
  }
  return hits.sort((a, b) => b.altitude - a.altitude);
}

/**
 * Return the place at the pointer on a cut.
 * @param {(altitude: number) => ArrayLike<number>} getPlace - See `getWallHits`.
 * @param {import('./cut.js').Cut} cut
 * @param {ArrayLike<number>} factors - Factors of the time. See `getFactors`.
 * @returns {(Hit & {column: import('./cut.js').Column}) | null} The place, and the nearest column.
 */
export function pickCut(getPlace, cut, factors) {
  const top = 1.2 * getTideAltitude(cut, cut.highest);
  for (const hit of getWallHits(getPlace, cut.line, {top, bottom: 0})) {
    const column = getNearestColumn(cut.columns, hit);
    if (hit.altitude <= getColumnTop(cut, column, factors)) return {...hit, column};
  }
  return null;
}

/** Return the column with the shortest distance to a place. */
function getNearestColumn(columns, place) {
  let nearest = columns[0];
  let shortest = Number.POSITIVE_INFINITY;
  for (const column of columns) {
    const distance = getDistance(column, place);
    if (distance < shortest) [nearest, shortest] = [column, distance];
  }
  return nearest;
}

// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
//
// A cut through the sea along a line. It stands on the globe like a wall. The lower band of the wall
// has the seabed, and the upper band has the tide. The two bands have different vertical scales,
// because the tide is some meters high and the sea is some hundred meters deep.
import {
  GLOBE_RADIUS,
  getBearing,
  getDestination,
  getDirection,
  getDistance,
  unwrapLongitude
} from './geodesy.js';
import {isSeaDepth} from './relief.js';
import {getHeight} from './tide-model.js';

/** Number of steps between two columns on the whole line. */
const STEPS = 320;
/** Height of the wall as a part of the length of the line, and its limits, m. */
const WALL = {part: 0.24, lowest: 12000, highest: 1200000};
/** Part of the wall for the seabed. The other part is for the tide. */
const SEABED_PART = 0.4;
/** Land is this much higher than the scale of the tide, as a part of the wall. */
const LAND_PART = 0.04;
/** Smallest depth and smallest tide that fill their bands, m. */
const SMALLEST = {depth: 20, tide: 0.5};
/** Shortest distance between two labels, as a part of the line. */
const LABEL_GAP = 0.16;
/** Shortest distance between two points of a line, m. */
const SHORTEST = 1000;
/** Possible steps between two marks, m, and the largest number of marks on the seabed. */
const MARKS = {
  tide: [0.1, 0.2, 0.5, 1, 2, 5, 10],
  seabed: [10, 20, 50, 100, 200, 500, 1000, 2000, 5000],
  count: 3
};

/**
 * The points of a line. The parts between the points are great circles.
 * @typedef {import('./geodesy.js').Position[]} Line
 */

/**
 * A place on the line of a cut.
 * @typedef {object} Column
 * @property {number} longitude - Degrees. See `getPlaces`.
 * @property {number} latitude - Degrees.
 * @property {boolean} isSea - False on land.
 * @property {number} depth - Depth of the seabed, m. 0 on land.
 * @property {Float32Array | null} parts - Tidal constants. See `getHeight`. Null: no data.
 * @property {boolean} isPoint - True at the points of the line.
 */

/**
 * A cut and its vertical scales.
 * @typedef {object} Cut
 * @property {Line} line
 * @property {Column[]} columns
 * @property {number} length - Length of the line, m.
 * @property {number} deepest - Depth at the bottom of the wall, m.
 * @property {number} highest - Largest tide height on the scale of the wall, m.
 * @property {number} seabedBand - Height of the lower band on the globe, m.
 * @property {number} tideBand - Height of the upper band on the globe, m.
 */

/**
 * Return a line with one more point. A point at the place of the last point has no effect.
 * @param {Line} line
 * @param {import('./geodesy.js').Position} point
 * @returns {Line}
 */
export function extendLine(line, point) {
  const isSame = line.length > 0 && getDistance(line.at(-1), point) < SHORTEST;
  return isSame ? line : [...line, point];
}

/** Return the length of a line, m. */
export function getLength(line) {
  return line.slice(1).reduce((sum, end, i) => sum + getDistance(line[i], end), 0);
}

/**
 * Return the points of a line, and places at equal steps between them. The longitudes have no jump at
 * the antimeridian, so they can be outside −180° to 180°.
 * @param {Line} line
 * @returns {(import('./geodesy.js').Position & {isPoint: boolean})[]}
 */
export function getPlaces(line) {
  const length = getLength(line);
  const places = [];
  /** Add a place with a longitude near the last one. */
  const add = ({longitude, latitude}, isPoint) => {
    const last = places.at(-1)?.longitude ?? longitude;
    places.push({longitude: unwrapLongitude(longitude, last), latitude, isPoint});
  };
  for (const [i, end] of line.entries()) {
    if (i > 0) {
      const start = line[i - 1];
      const distance = getDistance(start, end);
      const bearing = getBearing(start, end);
      const steps = Math.ceil((STEPS * distance) / length);
      for (let step = 1; step < steps; step++) {
        add(getDestination(start, bearing, (distance * step) / steps), false);
      }
    }
    add(end, true);
  }
  return places;
}

/** Round up to two digits, in steps of 5 in the second digit. */
function roundUp(value) {
  const step = 0.5 * 10 ** Math.floor(Math.log10(value));
  return Math.ceil(value / step) * step;
}

/**
 * Create a cut along a line.
 * @param {Line} line
 * @param {object} options
 * @param {(longitude: number, latitude: number) => number} options.getDepth - Depth of the seabed, m.
 * @param {(longitude: number, latitude: number) => Float32Array | null} options.getParts - Tidal
 *   constants of a place.
 * @param {(parts: Float32Array) => number} options.getLargest - Upper limit of the tide height, m.
 * @returns {Cut | null} Null for a line with less than two points.
 */
export function createCut(line, {getDepth, getParts, getLargest}) {
  if (line.length < 2) return null;
  const length = getLength(line);
  const columns = getPlaces(line).map(place => {
    const depth = getDepth(place.longitude, place.latitude);
    return {
      ...place,
      isSea: isSeaDepth(depth),
      depth: Math.max(0, depth),
      parts: getParts(place.longitude, place.latitude)
    };
  });
  let {depth: deepest, tide: highest} = SMALLEST;
  for (const {isSea, depth, parts} of columns) {
    deepest = Math.max(deepest, depth);
    if (parts && isSea) highest = Math.max(highest, getLargest(parts));
  }
  const wall = Math.min(WALL.highest, Math.max(WALL.lowest, WALL.part * length));
  return {
    line,
    columns,
    length,
    deepest: roundUp(deepest),
    highest: roundUp(highest),
    seabedBand: SEABED_PART * wall,
    tideBand: (1 - SEABED_PART) * wall
  };
}

/** Return the altitude of a depth on the wall, m. */
export function getSeabedAltitude({seabedBand, deepest}, depth) {
  return seabedBand * (1 - depth / deepest);
}

/** Return the altitude of a tide height on the wall, m. */
export function getTideAltitude({seabedBand, tideBand, highest}, height) {
  return seabedBand + (tideBand * (1 + height / highest)) / 2;
}

/** Return the altitude of land on the wall, m. */
function getLandAltitude({seabedBand, tideBand}) {
  return (seabedBand + tideBand) * (1 + LAND_PART);
}

/**
 * Return the altitude of the top of a column, m: the water now, or the land.
 * @param {Cut} cut
 * @param {Column} column
 * @param {ArrayLike<number>} factors - Factors of a time. See `getFactors`.
 */
export function getColumnTop(cut, {isSea, parts}, factors) {
  if (!isSea) return getLandAltitude(cut);
  return getTideAltitude(cut, parts ? getHeight(parts, factors) : 0);
}

/**
 * Create a wall with two vertices for each column.
 * @param {Column[]} columns
 * @param {(column: Column) => {altitudes: [number, number], colors: [ArrayLike<number>,
 *   ArrayLike<number>]} | null} getEnds - Lower and upper end. Null: a gap in the wall.
 */
function createWall(columns, getEnds) {
  const positions = new Float32Array(6 * columns.length);
  const colors = new Float32Array(6 * columns.length);
  const indices = [];
  let hasLast = false;
  for (const [i, column] of columns.entries()) {
    const ends = getEnds(column);
    if (ends) {
      const direction = getDirection(column.longitude, column.latitude);
      for (let end = 0; end < 2; end++) {
        const radius = GLOBE_RADIUS + ends.altitudes[end];
        for (let k = 0; k < 3; k++) positions[6 * i + 3 * end + k] = direction[k] * radius;
        colors.set(ends.colors[end], 6 * i + 3 * end);
      }
      const v = 2 * i;
      if (hasLast) indices.push(v - 2, v, v - 1, v - 1, v, v + 1);
    }
    hasLast = Boolean(ends);
  }
  return createMesh(positions, colors, Uint32Array.from(indices));
}

/**
 * Create a mesh for `SimpleMeshLayer`.
 * @param {Float32Array} positions - m from the center of the Earth.
 * @param {Float32Array} colors - 0 to 1.
 * @param {Uint32Array} indices
 */
function createMesh(positions, colors, indices) {
  return {
    attributes: {
      POSITION: {value: positions, size: 3},
      COLOR_0: {value: colors, size: 3}
    },
    indices: {value: indices, size: 1}
  };
}

/** Colors of the ground on the wall, from 0 to 1: at the bottom, on the seabed and on land. */
const GROUND_COLORS = {bottom: [0.17, 0.15, 0.13], top: [0.5, 0.43, 0.34], land: [0.38, 0.4, 0.33]};

/** Create the ground of a cut: the seabed and the land. */
export function createGround(cut) {
  const {bottom, top, land} = GROUND_COLORS;
  return createWall(cut.columns, ({isSea, depth}) => {
    if (!isSea) return {altitudes: [0, getLandAltitude(cut)], colors: [bottom, land]};
    return {altitudes: [0, getSeabedAltitude(cut, depth)], colors: [bottom, top]};
  });
}

/**
 * Create the water of a cut, from the seabed to the tide.
 * @param {Cut} cut
 * @param {object} options
 * @param {ArrayLike<number>} options.factors - Factors of a time. See `getFactors`.
 * @param {(height: number) => ArrayLike<number>} options.getColor - Color of a tide height, 0 to 1.
 * @param {ArrayLike<number>} options.bottom - Color at the seabed, 0 to 1.
 * @param {ArrayLike<number>} options.noData - Color of the surface without tidal constants, 0 to 1.
 */
export function createWater(cut, {factors, getColor, bottom, noData}) {
  return createWall(cut.columns, ({isSea, depth, parts}) => {
    if (!isSea) return null;
    const height = parts ? getHeight(parts, factors) : 0;
    return {
      altitudes: [getSeabedAltitude(cut, depth), getTideAltitude(cut, height)],
      colors: [bottom, parts ? getColor(height) : noData]
    };
  });
}

/**
 * Return lines on the wall, one for each part of the sea.
 * @param {Cut} cut
 * @param {(column: Column) => number | null} getAltitude - Altitude of the line at a column, m. Null:
 *   a gap in the line.
 * @returns {[number, number, number][][]} Longitude, latitude and altitude of the points.
 */
export function getWallLines({columns}, getAltitude) {
  const lines = [];
  let line = null;
  for (const column of columns) {
    const altitude = column.isSea ? getAltitude(column) : null;
    if (altitude === null) {
      line = null;
      continue;
    }
    if (!line) {
      line = [];
      lines.push(line);
    }
    line.push([column.longitude, column.latitude, altitude]);
  }
  return lines;
}

/** Return the points of the line that have room for a label. The two ends always have one. */
export function getLabelColumns({columns}) {
  const points = columns.flatMap(({isPoint}, i) => (isPoint ? [i] : []));
  const [last, gap] = [columns.length - 1, LABEL_GAP * columns.length];
  const labels = [0];
  for (const i of points) {
    if (i - labels.at(-1) >= gap && last - i >= gap) labels.push(i);
  }
  return [...labels, last].map(i => columns[i]);
}

/**
 * Return round values for the labels of the two bands.
 * @param {Cut} cut
 * @returns {{tide: {value: number, altitude: number}[], seabed: {value: number, altitude: number}[]}}
 *   Tide heights and depths, m, and their altitudes on the wall, m.
 */
export function getMarks(cut) {
  const {highest, deepest} = cut;
  const tideStep = MARKS.tide.findLast(step => step <= highest);
  const seabedStep = MARKS.seabed.find(step => deepest / step <= MARKS.count) ?? deepest;
  const tide = [];
  const last = Math.floor(highest / tideStep + 1e-9);
  for (let i = -last; i <= last; i++) {
    const value = Math.round(i * tideStep * 10) / 10;
    tide.push({value, altitude: getTideAltitude(cut, value)});
  }
  const seabed = [];
  for (let value = seabedStep; value <= deepest; value += seabedStep) {
    seabed.push({value, altitude: getSeabedAltitude(cut, value)});
  }
  return {tide, seabed};
}

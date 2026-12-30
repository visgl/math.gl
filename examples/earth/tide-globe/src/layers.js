// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
//
// The layers of a cut.
import {PathLayer, ScatterplotLayer, TextLayer} from '@deck.gl/layers';
import {SimpleMeshLayer} from '@deck.gl/mesh-layers';
import {NO_DATA_COLOR, getTideColor} from './colors.js';
import {
  createGround,
  createWater,
  getColumnTop,
  getLabelColumns,
  getMarks,
  getPlaces,
  getSeabedAltitude,
  getTideAltitude,
  getWallLines
} from './cut.js';
import {getBearing} from './geodesy.js';
import {NO_DATA, formatHeight} from './readout.js';
import {getHeight} from './tide-model.js';

/** One object with one position, for a mesh. */
const ORIGIN = [{}];
/** Color of the lines. */
const WHITE = [255, 255, 255];
/** Color of the texts. */
const TEXT = [231, 241, 250];
/** Color behind the texts. */
const PANEL = [7, 18, 30, 200];
/** Color of the water at the seabed, from 0 to 1. */
const DEEP_WATER = [0.05, 0.12, 0.19];

/** Create the layer of a mesh with fixed colors. */
const createMeshLayer = (id, mesh) =>
  new SimpleMeshLayer({
    id,
    data: ORIGIN,
    mesh,
    coordinateSystem: 'cartesian',
    getPosition: [0, 0, 0],
    getColor: WHITE,
    material: false,
    parameters: {cullMode: 'none'}
  });

/** Create a layer of lines. */
const createLineLayer = (id, data, props) =>
  new PathLayer({
    id,
    data,
    getPath: line => line,
    widthUnits: 'pixels',
    billboard: true,
    jointRounded: true,
    parameters: {cullMode: 'none'},
    ...props
  });

/** Create a layer of labels `{text, position}`. */
const createLabelLayer = (id, data, props) =>
  new TextLayer({
    id,
    data,
    getText: ({text}) => text,
    getPosition: ({position}) => position,
    getColor: TEXT,
    getSize: 12,
    fontFamily: 'system-ui, sans-serif',
    characterSet: 'auto',
    background: true,
    backgroundPadding: [5, 2],
    backgroundBorderRadius: 4,
    getBackgroundColor: PANEL,
    parameters: {depthCompare: 'always', cullMode: 'none'},
    ...props
  });

/**
 * Create the line on the globe while the user draws it.
 * @param {import('./cut.js').Line} line
 * @param {boolean} isDrawing
 */
export function createLineLayers(line, isDrawing) {
  if (!isDrawing || line.length === 0) return [];
  /** Return a place on the surface of the globe. */
  const getPosition = place => getPoint(place, 0);
  return [
    createLineLayer('line', [getPlaces(line).map(getPosition)], {getColor: WHITE, getWidth: 2}),
    new ScatterplotLayer({
      id: 'line-points',
      data: line,
      getPosition,
      getFillColor: WHITE,
      radiusUnits: 'pixels',
      getRadius: 4,
      billboard: true,
      parameters: {cullMode: 'none', depthCompare: 'always'}
    })
  ];
}

/** Return the lines on the wall for a tide height at each column, m. Null: a gap in the line. */
const getTideLine = (cut, getColumnHeight) =>
  getWallLines(cut, column => {
    const height = getColumnHeight(column);
    return height === null ? null : getTideAltitude(cut, height);
  });

/** Return the position of an altitude on a column. */
const getPoint = ({longitude, latitude}, altitude) => [longitude, latitude, altitude];

/**
 * Create the parts of a cut that do not change with the time.
 * @param {import('./cut.js').Cut} cut
 * @param {(parts: Float32Array) => number} getLargest - Upper limit of the tide height, m.
 */
export function createFixedLayers(cut, getLargest) {
  return [
    createMeshLayer('ground', createGround(cut)),
    createLineLayer(
      'mean',
      getTideLine(cut, () => 0),
      {
        getColor: [...WHITE, 90],
        getWidth: 1
      }
    ),
    createLineLayer(
      'limits',
      [1, -1].flatMap(sign => getTideLine(cut, ({parts}) => parts && sign * getLargest(parts))),
      {getColor: [...WHITE, 60], getWidth: 1}
    ),
    createLineLayer(
      'seabed',
      getWallLines(cut, ({depth}) => getSeabedAltitude(cut, depth)),
      {getColor: [255, 233, 200, 150], getWidth: 1.5}
    )
  ];
}

/**
 * Create the parts of a cut that move with the tide.
 * @param {import('./cut.js').Cut} cut
 * @param {object} options
 * @param {ArrayLike<number>} options.factors - Factors of the time. See `getFactors`.
 * @param {number} options.limit - Tide height of the last color, m.
 * @param {number} options.cameraBearing - Degrees.
 */
export function createMovingLayers(cut, {factors, limit, cameraBearing}) {
  /** Return the tide height at a column, m. Null: no data. */
  const getColumnHeight = ({parts}) => parts && getHeight(parts, factors);
  const water = createWater(cut, {
    factors,
    getColor: height => getTideColor(height, limit),
    bottom: DEEP_WATER,
    noData: NO_DATA_COLOR
  });
  const {columns} = cut;
  const points = getLabelColumns(cut).filter(({isSea}) => isSea);
  // The scales are at the left end of the cut.
  const bearing = getBearing(columns[0], columns.at(-1)) - (cameraBearing * Math.PI) / 180;
  const left = Math.sin(bearing) > 0 ? columns[0] : columns.at(-1);
  const {tide, seabed} = getMarks(cut);
  return [
    createMeshLayer('water', water),
    createLineLayer('tide-line', getTideLine(cut, getColumnHeight), {
      getColor: WHITE,
      getWidth: 2.5
    }),
    createLabelLayer(
      'scales',
      [
        ...tide.map(({value, altitude}) => ({
          text: formatHeight(value).replace('.0', ''),
          position: getPoint(left, altitude)
        })),
        ...seabed.map(({value, altitude}) => ({
          text: `${value} m deep`,
          position: getPoint(left, altitude)
        }))
      ],
      {getTextAnchor: 'end', getPixelOffset: [-8, 0]}
    ),
    createLabelLayer(
      'heights',
      points.map(column => ({
        text: column.parts ? formatHeight(getColumnHeight(column)) : NO_DATA.value,
        position: getPoint(column, getColumnTop(cut, column, factors)),
        // The first label does not cover the scale.
        anchor: column === left ? 'start' : 'middle'
      })),
      {getSize: 14, getPixelOffset: [0, -16], getTextAnchor: ({anchor}) => anchor}
    )
  ];
}

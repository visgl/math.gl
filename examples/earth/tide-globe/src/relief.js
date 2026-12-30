// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
//
// Elevations: a coarse grid of the whole Earth, and terrain tiles along a line.
import {EARTH_RADIUS, normalizeLongitude} from './geodesy.js';

/** Side of a terrain tile, pixels. */
const TILE_SIZE = 256;
/** Highest zoom level for a line. The depths of the sea have no more details. */
const LARGEST_ZOOM = 10;
/** Web Mercator has no tiles north and south of this latitude, degrees. */
const LARGEST_LATITUDE = 85.0511;
/** Degrees to radians. */
const RADIANS = Math.PI / 180;
/** Nodes of the global grid. */
const RELIEF_SIZE = {columns: 721, rows: 361};
/** Elevation of a pixel with only zeros, m. */
const LOWEST = -32768;
/** Land starts at this elevation, m. Some terrain tiles have 0 m for all water near a coast. */
export const LAND_ELEVATION = 0.25;

/** Return true if a place with this depth in m is in the sea. */
export const isSeaDepth = depth => depth > -LAND_ELEVATION;

/**
 * Load the global grid.
 * @param {string} url
 * @param {AbortSignal} [signal] - Stops the request.
 * @returns {Promise<Int16Array>} Elevations, m, from south to north and from west to east.
 */
export async function loadRelief(url, signal) {
  const response = await fetch(url, {signal});
  if (!response.ok) throw new Error(`Global relief: HTTP ${response.status}`);
  const heights = new Int16Array(await response.arrayBuffer());
  const {columns, rows} = RELIEF_SIZE;
  if (heights.length !== columns * rows) throw new Error('Global relief: unexpected size');
  return heights;
}

/**
 * Return the depth of the seabed from the global grid, m. It is negative on land.
 * @param {Int16Array} heights - The global grid.
 * @param {number} longitude - Degrees.
 * @param {number} latitude - Degrees.
 */
export function sampleRelief(heights, longitude, latitude) {
  const {columns, rows} = RELIEF_SIZE;
  const u = ((normalizeLongitude(longitude) + 180) / 360) * (columns - 1);
  const v = ((latitude + 90) / 180) * (rows - 1);
  const x = Math.min(columns - 2, Math.floor(u));
  const y = Math.min(rows - 2, Math.max(0, Math.floor(v)));
  const south = y * columns + x;
  const north = south + columns;
  const [s, t] = [u - x, v - y];
  return -(
    (1 - t) * ((1 - s) * heights[south] + s * heights[south + 1]) +
    t * ((1 - s) * heights[north] + s * heights[north + 1])
  );
}

/**
 * Create an image of the global grid. Its bytes give the elevation, as in a terrain tile.
 * @param {Int16Array} heights - The global grid.
 * @returns {{width: number, height: number, data: Uint8Array}}
 */
export function createReliefImage(heights) {
  const {columns, rows} = RELIEF_SIZE;
  const [width, height] = [columns - 1, rows - 1];
  const data = new Uint8Array(4 * width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // A pixel is between four nodes.
      const south = (height - 1 - y) * columns + x;
      const north = south + columns;
      const sum = heights[south] + heights[south + 1] + heights[north] + heights[north + 1];
      const value = Math.round((sum / 4 - LOWEST) * 256);
      data.set([value >> 16, (value >> 8) & 255, value & 255, 255], 4 * (y * width + x));
    }
  }
  return {width, height, data};
}

/**
 * Return the Web Mercator pixel of a position.
 * @param {number} longitude - Degrees.
 * @param {number} latitude - Degrees.
 * @param {number} zoom - Zoom level of the tiles.
 * @returns {[number, number]} Pixels from the west edge and from the north edge of the world.
 */
export function getTilePixel(longitude, latitude, zoom) {
  const world = TILE_SIZE * 2 ** zoom;
  return [
    ((longitude + 180) / 360) * world,
    ((1 - Math.asinh(Math.tan(latitude * RADIANS)) / Math.PI) / 2) * world
  ];
}

/** Return the lowest zoom level with pixels that are not larger than a step in m. */
export function getTileZoom(latitude, step) {
  const circle = 2 * Math.PI * EARTH_RADIUS * Math.cos(latitude * RADIANS);
  const zoom = Math.ceil(Math.log2(circle / (TILE_SIZE * step)));
  return Math.min(LARGEST_ZOOM, Math.max(0, zoom));
}

/**
 * Return the elevation at a position in a tile, m. A value is at the center of its pixel. The shader
 * has the same interpolation.
 * @param {number} u - Pixels from the west edge.
 * @param {number} v - Pixels from the north edge.
 * @param {(x: number, y: number) => ArrayLike<number>} readPixels - Returns the elevations of four
 *   pixels, m: the one at column x and row y, its east neighbor, and the two pixels south of them.
 */
function interpolate(u, v, readPixels) {
  /** Return the distance from the center of the first pixel. */
  const limit = value => Math.min(TILE_SIZE - 1, Math.max(0, value - 0.5));
  const [x, y] = [u, v].map(value => Math.min(TILE_SIZE - 2, Math.floor(limit(value))));
  const [s, t] = [limit(u) - x, limit(v) - y];
  const [a, b, c, d] = readPixels(x, y);
  return (1 - t) * ((1 - s) * a + s * b) + t * ((1 - s) * c + s * d);
}

/**
 * Create an index of the terrain tiles on the screen.
 * @param {(image: ImageBitmap, x: number, y: number) => ArrayLike<number>} readPixels - Returns the
 *   elevations of four pixels, m. See `interpolate`.
 */
export function createTileIndex(readPixels) {
  const tiles = new Map();
  /** Return the name of a tile. */
  const getKey = ({x, y, z}) => `${z}/${x}/${y}`;
  return {
    /** Add a tile of a `TileLayer`. */
    add({index, data}) {
      tiles.set(getKey(index), data);
    },
    /** Remove a tile of a `TileLayer`. */
    remove({index}) {
      tiles.delete(getKey(index));
    },
    /**
     * Return the elevation of a place from the tile with the most details, m. Null: no tile.
     * @param {import('./geodesy.js').Position} place
     */
    getElevation({longitude, latitude}) {
      const zooms = Array.from(tiles.keys(), key => Number.parseInt(key, 10));
      for (let z = Math.max(-1, ...zooms); z >= 0; z--) {
        const [px, py] = getTilePixel(normalizeLongitude(longitude), latitude, z);
        const [x, y] = [Math.floor(px / TILE_SIZE), Math.floor(py / TILE_SIZE)];
        const image = tiles.get(getKey({x, y, z}));
        if (image) {
          const [u, v] = [px - x * TILE_SIZE, py - y * TILE_SIZE];
          return interpolate(u, v, (...pixel) => readPixels(image, ...pixel));
        }
      }
      return null;
    }
  };
}

/** Return the elevations of the pixels of a terrain tile, m. */
const decodeElevations = data =>
  Float32Array.from({length: data.length / 4}, (_, i) => {
    return data[4 * i] * 256 + data[4 * i + 1] + data[4 * i + 2] / 256 + LOWEST;
  });

/** Create a function that reads the elevations of four pixels of an image. See `createTileIndex`. */
export function createPixelReader() {
  const context = new OffscreenCanvas(2, 2).getContext('2d', {willReadFrequently: true});
  return (image, x, y) => {
    context.drawImage(image, -x, -y);
    return decodeElevations(context.getImageData(0, 0, 2, 2).data);
  };
}

/** Load one terrain tile and return its elevations, m. */
export async function loadTile(zoom, x, y, signal) {
  const url = `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${zoom}/${x}/${y}.png`;
  const response = await fetch(url, {signal});
  if (!response.ok) throw new Error(`Terrain tile: HTTP ${response.status}`);
  const options = {colorSpaceConversion: 'none', premultiplyAlpha: 'none'};
  const bitmap = await createImageBitmap(await response.blob(), options);
  const canvas = new OffscreenCanvas(TILE_SIZE, TILE_SIZE);
  const context = canvas.getContext('2d', {willReadFrequently: true});
  context.drawImage(bitmap, 0, 0);
  bitmap.close();
  return decodeElevations(context.getImageData(0, 0, TILE_SIZE, TILE_SIZE).data);
}

/**
 * Load the terrain tiles of some places.
 * @param {import('./geodesy.js').Position[]} places
 * @param {number} zoom - Zoom level of the tiles.
 * @param {(zoom: number, x: number, y: number) => Promise<Float32Array>} load - Loads one tile.
 * @param {(longitude: number, latitude: number) => number} getPolarDepth - Depth near a pole, m. Web
 *   Mercator has no tiles there.
 * @returns {Promise<(longitude: number, latitude: number) => number>} The depth of the seabed near
 *   these places, m. It is negative on land.
 */
export async function createTileSampler(places, zoom, load, getPolarDepth) {
  const last = 2 ** zoom - 1;
  /** Return the numbers of a tile, and the pixel in this tile. */
  const locate = (longitude, latitude) => {
    const [px, py] = getTilePixel(normalizeLongitude(longitude), latitude, zoom);
    const x = Math.min(last, Math.floor(px / TILE_SIZE));
    const y = Math.min(last, Math.max(0, Math.floor(py / TILE_SIZE)));
    return {x, y, key: `${x}/${y}`, u: px - x * TILE_SIZE, v: py - y * TILE_SIZE};
  };
  /** Return true if there is a tile at a latitude. */
  const hasTile = latitude => Math.abs(latitude) < LARGEST_LATITUDE;
  const jobs = new Map();
  for (const {longitude, latitude} of places) {
    if (!hasTile(latitude)) continue;
    const {x, y, key} = locate(longitude, latitude);
    if (!jobs.has(key)) jobs.set(key, load(zoom, x, y));
  }
  const elevations = await Promise.all(jobs.values());
  const tiles = new Map(Array.from(jobs.keys(), (key, i) => [key, elevations[i]]));
  return (longitude, latitude) => {
    if (!hasTile(latitude)) return getPolarDepth(longitude, latitude);
    const {key, u, v} = locate(longitude, latitude);
    const elevations = tiles.get(key);
    return -interpolate(u, v, (x, y) => {
      const i = y * TILE_SIZE + x;
      return [i, i + 1, i + TILE_SIZE, i + TILE_SIZE + 1].map(pixel => elevations[pixel]);
    });
  };
}

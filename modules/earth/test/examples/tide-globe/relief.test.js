// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createReliefImage,
  createTileIndex,
  createTileSampler,
  getTilePixel,
  getTileZoom,
  sampleRelief
} from '../../../../../examples/earth/tide-globe/src/relief.js';
import {near} from './near.js';

/** Elevation = 10 × longitude + 2 × latitude, on the global grid. */
function createPlane() {
  const heights = new Int16Array(721 * 361);
  for (let row = 0; row < 361; row++) {
    for (let column = 0; column < 721; column++) {
      heights[row * 721 + column] = 10 * (column / 2 - 180) + 2 * (row / 2 - 90);
    }
  }
  return heights;
}

test('sampleRelief reads the global grid from south to north and from west to east', () => {
  const heights = createPlane();
  near(sampleRelief(heights, 20, 40), -280, 1e-9, 'node');
  near(sampleRelief(heights, 20.25, 40.25), -283, 1e-9, 'between four nodes');
  near(sampleRelief(heights, -180, -90), 1980, 1e-9, 'south-west corner');
  near(sampleRelief(heights, 179.999999, 90), -1980, 1e-4, 'north-east corner');
});

test('the relief image has the elevation in its bytes, as a terrain tile', () => {
  const {width, height, data} = createReliefImage(createPlane());
  assert.deepEqual([width, height, data.length], [720, 360, 4 * 720 * 360]);
  // The rows of an image go to the south, and a value is at the center of its pixel.
  for (const [x, y] of [
    [0, 0],
    [400, 100],
    [719, 359]
  ]) {
    const [r, g, b, a] = data.subarray(4 * (y * 720 + x));
    const expected = 10 * ((x + 0.5) / 2 - 180) + 2 * (90 - (y + 0.5) / 2);
    near(256 * r + g + b / 256 - 32768, expected, 0.5, `pixel ${x}, ${y}`);
    assert.equal(a, 255);
  }
});

test('getTilePixel gives Web Mercator pixels', () => {
  assert.deepEqual(getTilePixel(0, 0, 3), [1024, 1024]);
  const [x, y] = getTilePixel(-180, 85.05112877980659, 0);
  near(x, 0, 1e-9, 'west');
  near(y, 0, 1e-9, 'north');
});

test('getTileZoom gives pixels that are not larger than a step', () => {
  for (const latitude of [0, 45, -60]) {
    for (const step of [500, 3000, 30000]) {
      const pixel = (40030229 * Math.cos((latitude * Math.PI) / 180)) / 256;
      const zoom = getTileZoom(latitude, step);
      assert.ok(pixel / 2 ** zoom <= step, `${step} m at ${latitude}°`);
      assert.ok(pixel / 2 ** (zoom - 1) > step, `${step} m at ${latitude}°`);
    }
  }
  assert.equal(getTileZoom(0, 1e9), 0);
  assert.equal(getTileZoom(0, 1), 10);
});

test('the tile sampler loads each tile one time and interpolates between pixels', async () => {
  const zoom = 5;
  const requests = [];
  /** Elevation = −100 − pixel column − 3 × pixel row, in pixels of the world. */
  const loadTile = async (z, x, y) => {
    requests.push(`${z}/${x}/${y}`);
    return Float32Array.from(
      {length: 256 * 256},
      (_, i) => -100 - (256 * x + (i % 256) + 0.5) - 3 * (256 * y + Math.floor(i / 256) + 0.5)
    );
  };
  const places = [
    {longitude: -67, latitude: 43.7},
    {longitude: -66.9, latitude: 43.8},
    {longitude: -40, latitude: 43.7},
    {longitude: 200, latitude: -20}
  ];
  const getDepth = await createTileSampler(places, zoom, loadTile);
  assert.equal(new Set(requests).size, requests.length);
  assert.equal(requests.length, 3);
  for (const {longitude, latitude} of places) {
    const [px, py] = getTilePixel(longitude > 180 ? longitude - 360 : longitude, latitude, zoom);
    // The first and the last half pixel of a tile have the value of the pixel.
    near(getDepth(longitude, latitude), 100 + px + 3 * py, 2.1, `${longitude}, ${latitude}`);
  }
  const [px, py] = getTilePixel(-66.9, 43.8, zoom);
  near(getDepth(-66.9, 43.8), 100 + px + 3 * py, 1e-2, 'inside a tile');
});

test('a line near a pole uses the other relief, because Web Mercator has no tiles there', async () => {
  const requests = [];
  /** Load a flat tile. */
  const loadTile = async (...tile) => {
    requests.push(tile);
    return new Float32Array(256 * 256).fill(-7);
  };
  const places = [84, 86, 90, -86].map(latitude => ({longitude: 30, latitude}));
  const getDepth = await createTileSampler(places, 3, loadTile, (_, latitude) => 1000 + latitude);
  assert.deepEqual(requests, [[3, 4, 0]]);
  assert.deepEqual(
    places.map(({longitude, latitude}) => getDepth(longitude, latitude)),
    [7, 1086, 1090, 914]
  );
});

test('the tile index gives the elevation from the tile with the most details', () => {
  /** Read four pixels of an image with one elevation. */
  const index = createTileIndex(({elevation}) => new Float32Array(4).fill(elevation));
  const [world, detail] = [
    {index: {x: 0, y: 0, z: 0}, data: {elevation: 10}},
    {index: {x: 4, y: 5, z: 4}, data: {elevation: -20}}
  ];
  const place = {longitude: -70, latitude: 45};
  assert.equal(index.getElevation(place), null, 'no tile');
  index.add(world);
  index.add(detail);
  assert.equal(index.getElevation(place), -20);
  assert.equal(index.getElevation({longitude: 290, latitude: 45}), -20, 'other longitude');
  assert.equal(index.getElevation({longitude: 100, latitude: 45}), 10, 'only in the coarse tile');
  assert.equal(index.getElevation({longitude: 0, latitude: 89}), null, 'near the pole');
  index.remove(detail);
  assert.equal(index.getElevation(place), 10);
});

test('the tile index interpolates between four pixels, as the shader does', () => {
  /** Elevation = pixel column + 1000 × pixel row, at the center of a pixel. */
  const readPixels = (_, x, y) => {
    assert.ok(x >= 0 && x <= 254 && y >= 0 && y <= 254, `pixels at ${x}, ${y}`);
    return [0, 1, 1000, 1001].map(offset => offset + x + 1000 * y);
  };
  const index = createTileIndex(readPixels);
  index.add({index: {x: 0, y: 0, z: 0}, data: {}});
  for (const [u, v] of [
    [100.5, 60.5],
    [100.9, 60.5],
    [100.2, 61.4],
    [0.2, 100.5],
    [255.8, 100.5]
  ]) {
    const longitude = (u / 256) * 360 - 180;
    const latitude = (Math.atan(Math.sinh(Math.PI * (1 - v / 128))) * 180) / Math.PI;
    // Outside the centers of the first and the last pixel, the elevation does not change.
    const expected = Math.min(255, Math.max(0, u - 0.5)) + 1000 * (v - 0.5);
    near(index.getElevation({longitude, latitude}), expected, 1e-6, `pixel ${u}, ${v}`);
  }
});

test('a failed request of more than one tile is one error', async () => {
  const places = [0, 90].map(longitude => ({longitude, latitude: 0}));
  const unhandled = [];
  /** Keep an error that no code catches. */
  const listen = error => unhandled.push(error);
  process.on('unhandledRejection', listen);
  /** Each request fails. */
  const load = async (_zoom, x) => {
    throw new Error(`tile ${x}`);
  };
  await assert.rejects(createTileSampler(places, 2, load), /tile 2/);
  await new Promise(resolve => setTimeout(resolve, 10));
  process.off('unhandledRejection', listen);
  assert.deepEqual(unhandled, []);
});

// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import {RANGE_PALETTE, TIDE_PALETTE} from './colors.js';
import {MAX_WINDOWS, createTexels} from './tide-atlas.js';

/** Return the colors of a palette as an array of `vec4`. */
const flattenPalette = palette => Float32Array.from(palette.flatMap(color => [...color, 1]));

/** Create a texture with some grids of an atlas. */
function createGridTexture(device, id, {width, height, depth, data}) {
  return device.createTexture({
    id,
    dimension: '2d-array',
    format: 'rgba16float',
    width,
    height,
    depth,
    data,
    sampler: {
      minFilter: 'linear',
      magFilter: 'linear',
      addressModeU: 'clamp-to-edge',
      addressModeV: 'clamp-to-edge'
    }
  });
}

/**
 * Copy an atlas to the GPU: one texture for the world, and one texture for all windows.
 * @param {import('@luma.gl/core').Device} device
 * @param {import('./tide-atlas.js').TideAtlas} atlas
 */
export function createTideTextures(device, {grids: [world, ...windows]}) {
  const [worldTexels, windowTexels] = [[world], windows].map(createTexels);
  const layerCount = worldTexels.depth;
  const textures = {
    tideWorld: createGridTexture(device, 'tide-world', worldTexels),
    tideWindows: createGridTexture(device, 'tide-windows', windowTexels),
    tideFactors: device.createTexture({
      id: 'tide-factors',
      format: 'rgba32float',
      width: layerCount,
      height: 1,
      sampler: {minFilter: 'nearest', magFilter: 'nearest'}
    })
  };
  const windowFrames = new Float32Array(4 * MAX_WINDOWS);
  const windowSizes = new Float32Array(4 * MAX_WINDOWS);
  for (const [i, {west, south, step, columns, rows}] of windows.entries()) {
    windowFrames.set([west, south, step, windowTexels.starts[i]], 4 * i);
    windowSizes.set([columns, rows, 0, 0], 4 * i);
  }
  /** Uniforms that never change, and the textures. */
  const base = {
    ...textures,
    tidePalette: flattenPalette(TIDE_PALETTE),
    rangePalette: flattenPalette(RANGE_PALETTE),
    worldFrame: [world.west, world.south, world.step, 0],
    windowFrames,
    windowSizes,
    windowCount: windows.length,
    layerCount
  };
  let last = {key: '', uniforms: null};
  return {
    /**
     * Set the factors of a time.
     * @param {ArrayLike<number>} factors - See `getFactors`.
     */
    setFactors(factors) {
      const texels = new Float32Array(4 * layerCount);
      texels.set(factors);
      textures.tideFactors.writeData(texels);
    },
    /**
     * Return the uniforms and the textures. The object is the same until a value changes.
     * @param {object} options
     * @param {number} options.limit - Height of the last color, m. For the range: half of the range.
     * @param {number} options.contourStep - Difference between two lines of equal height, m.
     * @param {boolean} options.showsRange - True: the tidal range. False: the height now.
     */
    getUniforms({limit, contourStep, showsRange}) {
      const key = [limit, contourStep, showsRange].join();
      if (key !== last.key) {
        const uniforms = {...base, limit, contourStep, showsRange: showsRange ? 1 : 0};
        last = {key, uniforms};
      }
      return last.uniforms;
    },
    /** Release the memory of the GPU. */
    destroy() {
      for (const texture of Object.values(textures)) texture.destroy();
    }
  };
}

// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import {TileLayer} from '@deck.gl/geo-layers';
import {BitmapLayer} from '@deck.gl/layers';

/** The AWS Terrain Tiles endpoint for byte-encoded elevations. */
const TERRARIUM_URL = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png';

/** Color each fragment from its original Terrarium texel in the WebGL bitmap shader. */
class ReliefBitmapLayer extends BitmapLayer {
  /** Name used by deck.gl for the tile renderer. */
  static layerName = 'ReliefBitmapLayer';

  /** Reuse the bitmap's texture sample and preserve its alpha and picking behavior. */
  getShaders() {
    const shaders = super.getShaders();
    return {
      ...shaders,
      inject: {
        ...shaders.inject,
        'fs:#main-end': `
          if (!bool(picking.isActive)) {
            vec3 rgb = bitmapColor.rgb * 255.0;
            float height = dot(rgb, vec3(256.0, 1.0, 1.0 / 256.0)) - 32768.0;
            vec3 ocean = mix(vec3(0.035, 0.085, 0.15), vec3(0.08, 0.22, 0.31),
                             smoothstep(-6000.0, 0.0, height));
            vec3 land = mix(vec3(0.36, 0.42, 0.35), vec3(0.78, 0.75, 0.64),
                            smoothstep(0.0, 3200.0, height));
            fragColor.rgb = height < 0.0 ? ocean : land;
          }
        `
      }
    };
  }
}

/** Create the tiled land relief and sea depth layer for a Web Mercator view.
 * The optional bay props travel with the bitmap layer independently of its tile data.
 * @param {object} options
 * @param {string} options.id - Stable deck.gl layer ID.
 * @param {number | null} options.waterLevel - Water level above NAVD88, or null for relief only.
 * @param {[number, number, number, number]} [options.bayBounds] - West, south, east and north in degrees.
 * @param {number} [options.mllw] - Mean lower low water above NAVD88 in metres.
 * @param {number} [options.mhhw] - Mean higher high water above NAVD88 in metres.
 * @returns {TileLayer}
 */
export function createReliefLayer({id, waterLevel, bayBounds, mllw, mhhw}) {
  return new TileLayer({
    id,
    data: TERRARIUM_URL,
    tileSize: 256,
    maxZoom: 15,
    loadOptions: {imagebitmap: {colorSpaceConversion: 'none', premultiplyAlpha: 'none'}},
    renderSubLayers: props => {
      const {id: tileId, data, tile} = props;
      if (!data) return null;
      const {west, south, east, north} = tile.bbox;
      return new ReliefBitmapLayer({
        id: tileId,
        image: data,
        bounds: [west, south, east, north],
        // Mipmaps average RGB channels, so use the original texel even when zoomed out.
        textureParameters: {minFilter: 'nearest', magFilter: 'nearest', mipmapFilter: 'none'},
        waterLevel,
        bayBounds,
        mllw,
        mhhw
      });
    }
  });
}

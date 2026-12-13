// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import {TileLayer} from '@deck.gl/geo-layers';
import {BitmapLayer} from '@deck.gl/layers';

/** The AWS Terrain Tiles endpoint for byte-encoded elevations. */
const TERRARIUM_URL = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png';

/** Reuse each cached tile's bitmap bounds so a tide update leaves its mesh intact. */
const bitmapBounds = new WeakMap();

/** Fragment uniforms for an optional tide overlay on a Terrarium bitmap. */
const reliefUniforms = {
  name: 'relief',
  fs: `\
layout(std140) uniform reliefUniforms {
  vec4 tileBounds;
  vec4 bayBounds;
  float waterLevel;
  float mllw;
  float mhhw;
  float bayEnabled;
} relief;
`,
  uniformTypes: {
    tileBounds: 'vec4<f32>',
    bayBounds: 'vec4<f32>',
    waterLevel: 'f32',
    mllw: 'f32',
    mhhw: 'f32',
    bayEnabled: 'f32'
  }
};

/** Uniform bounds used when the tide overlay is disabled. */
const EMPTY_BOUNDS = [0, 0, 0, 0];

/** Color each fragment from its original Terrarium texel in the WebGL bitmap shader. */
class ReliefBitmapLayer extends BitmapLayer {
  /** Name used by deck.gl for the tile renderer. */
  static layerName = 'ReliefBitmapLayer';

  /** Reuse the bitmap's texture sample and preserve its alpha and picking behavior. */
  getShaders() {
    const shaders = super.getShaders();
    return {
      ...shaders,
      modules: [...shaders.modules, reliefUniforms],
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

            if (relief.bayEnabled > 0.5) {
              // Interpolate the tile's Web Mercator corners with the bitmap UV, then unproject.
              vec2 mercator = mix(lnglat_to_mercator(relief.tileBounds.xw),
                                  lnglat_to_mercator(relief.tileBounds.zy), vTexCoord);
              vec2 lngLat = mercator_to_lnglat(mercator);
              if (all(greaterThanEqual(lngLat, relief.bayBounds.xy)) &&
                  all(lessThanEqual(lngLat, relief.bayBounds.zw))) {
                // Match classifyCell: wet takes precedence over the exposed tidal band.
                if (height < relief.waterLevel) {
                  // Lighter than the deepest ocean colour, so covered flats read as shallow water.
                  fragColor.rgb = vec3(0.16, 0.42, 0.58);
                } else if (height >= relief.mllw && height <= relief.mhhw) {
                  fragColor.rgb = vec3(0.87, 0.76, 0.54);
                } else {
                  fragColor.rgb = land;
                }
              }
            }
          }
        `
      }
    };
  }

  /** Apply the tide uniforms while keeping the bitmap image and sampler unchanged. */
  draw(options) {
    const {bounds, bayBounds, waterLevel, mllw, mhhw} = this.props;
    this.state.model?.shaderInputs.setProps({
      relief: {
        tileBounds: bounds,
        bayBounds: bayBounds ?? EMPTY_BOUNDS,
        waterLevel: waterLevel ?? 0,
        mllw: mllw ?? 0,
        mhhw: mhhw ?? 0,
        bayEnabled: waterLevel != null && bayBounds ? 1 : 0
      }
    });
    super.draw(options);
  }
}

/** Render a cached Terrarium tile with the current tide uniforms. */
function renderReliefTile(props) {
  const {data, tile} = props;
  if (!data) return null;
  const {bbox} = tile;
  let bounds = bitmapBounds.get(bbox);
  if (!bounds) {
    const {west, south, east, north} = bbox;
    bounds = [west, south, east, north];
    bitmapBounds.set(bbox, bounds);
  }
  // Forward the sublayer props from TileLayer (id, opacity, _offset and the bay uniforms).
  return new ReliefBitmapLayer(props, {
    data: null,
    image: data,
    bounds,
    // Mipmaps average RGB channels, so use the original texel even when zoomed out.
    textureParameters: {minFilter: 'nearest', magFilter: 'nearest', mipmapFilter: 'none'}
  });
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
    renderSubLayers: renderReliefTile,
    waterLevel,
    bayBounds,
    mllw,
    mhhw
  });
}

// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
//
// The surface of the globe. The fragment shader reads the elevation of a terrain tile. On land, it
// draws the relief. On the sea, it adds the tidal constituents of the pixel. In an animation, only
// the factors of the time change. They are in one small texture for all tiles.
import {TileLayer} from '@deck.gl/geo-layers';
import {BitmapLayer} from '@deck.gl/layers';
import {NO_DATA_COLOR} from './colors.js';
import {LAND_ELEVATION} from './relief.js';
import {MAX_WINDOWS, SMALLEST_TIDE, WINDOW_MARGIN} from './tide-atlas.js';

/** AWS Terrain Tiles. The red, green and blue bytes give the elevation. */
const TERRAIN_URL = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png';
/** Altitude of the surface below the tiles, m. */
const BASE_ALTITUDE = -20000;

/** Uniforms and textures of the tide. */
const tideUniforms = {
  name: 'tide',
  fs: `\
// The frame of a grid has its west edge, its south edge, its step and its first column in the texture.
layout(std140) uniform tideUniforms {
  vec4 tidePalette[5];
  vec4 rangePalette[5];
  vec4 windowFrames[${MAX_WINDOWS}];
  vec4 windowSizes[${MAX_WINDOWS}];
  vec4 worldFrame;
  float windowCount;
  float layerCount;
  float limit;
  float contourStep;
  float showsRange;
  float texelDegrees;
} tide;
uniform highp sampler2DArray tideWorld;
uniform highp sampler2DArray tideWindows;
uniform highp sampler2D tideFactors;
`,
  uniformTypes: {
    tidePalette: ['vec4<f32>', 5],
    rangePalette: ['vec4<f32>', 5],
    windowFrames: ['vec4<f32>', MAX_WINDOWS],
    windowSizes: ['vec4<f32>', MAX_WINDOWS],
    worldFrame: 'vec4<f32>',
    windowCount: 'f32',
    layerCount: 'f32',
    limit: 'f32',
    contourStep: 'f32',
    showsRange: 'f32',
    texelDegrees: 'f32'
  }
};

/** Functions of the fragment shader. */
const TIDE_FUNCTIONS = `
in vec2 vLngLat;

// Elevation of one pixel of a terrain tile, m.
float tide_getTexelElevation(sampler2D image, vec2 texel) {
  ivec2 last = textureSize(image, 0) - 1;
  vec3 rgb = texelFetch(image, clamp(ivec2(texel), ivec2(0), last), 0).rgb * 255.0;
  return dot(rgb, vec3(256.0, 1.0, 1.0 / 256.0)) - 32768.0;
}

// Elevation, m, and its change to the next pixel in the east and in the south.
vec3 tide_getGround(sampler2D image, vec2 uv) {
  vec2 point = uv * vec2(textureSize(image, 0)) - 0.5;
  vec2 corner = floor(point);
  vec2 t = point - corner;
  float a = tide_getTexelElevation(image, corner);
  float b = tide_getTexelElevation(image, corner + vec2(1.0, 0.0));
  float c = tide_getTexelElevation(image, corner + vec2(0.0, 1.0));
  float d = tide_getTexelElevation(image, corner + vec2(1.0, 1.0));
  return vec3(
    mix(mix(a, b, t.x), mix(c, d, t.x), t.y),
    mix(b - a, d - c, t.y),
    mix(c - a, d - b, t.x)
  );
}

// Light from the north-west on the relief. Flat ground has the value 1.
float tide_getShade(vec2 slope, float latitude) {
  float meters = tide.texelDegrees * 111195.0 * max(0.05, cos(radians(latitude)));
  float exaggeration = clamp(0.155 * sqrt(meters), 2.0, 30.0);
  vec2 rise = slope * exaggeration / meters;
  float light = dot(normalize(vec3(-rise.x, rise.y, 1.0)), vec3(-0.5, 0.5, 0.7071));
  return 0.45 + 0.78 * max(0.0, light);
}

// The parts of two constituents at a node of a texture with grids.
vec4 tide_readParts(highp sampler2DArray grids, vec2 node, int layer) {
  vec2 size = vec2(textureSize(grids, 0).xy);
  return textureLod(grids, vec3((node + 0.5) / size, float(layer)), 0.0);
}

// The factors of two constituents for the current time.
vec4 tide_getFactors(int layer) {
  return texelFetch(tideFactors, ivec2(layer, 0), 0);
}

// The tide at a pixel, m.
struct Tide {
  float height;
  // Upper limit of the height in this year.
  float limit;
  // Sum of the amplitudes without the factors of the year.
  float sum;
  // The parts of M2.
  vec2 m2;
};

// The tide at this pixel. The function sampleAtlas uses the same grids.
Tide tide_getTide() {
  vec2 worldNode = (vLngLat - tide.worldFrame.xy) / tide.worldFrame.z;
  int count = int(tide.windowCount);
  // The node of each fine grid at this place, and the part of this grid in the result.
  vec2 nodes[${MAX_WINDOWS}];
  float shares[${MAX_WINDOWS}];
  for (int i = 0; i < count; i++) {
    vec4 frame = tide.windowFrames[i];
    vec2 node = (vLngLat - frame.xy) / frame.z;
    vec2 rest = tide.windowSizes[i].xy - 1.0 - node;
    float edge = min(min(node.x, node.y), min(rest.x, rest.y));
    shares[i] = smoothstep(0.0, ${WINDOW_MARGIN.toFixed(1)}, edge);
    nodes[i] = node + vec2(frame.w, 0.0);
  }
  Tide result = Tide(0.0, 0.0, 0.0, vec2(0.0));
  for (int layer = 0; layer < int(tide.layerCount); layer++) {
    vec4 parts = tide_readParts(tideWorld, worldNode, layer);
    for (int i = 0; i < count; i++) {
      if (shares[i] == 0.0) continue;
      parts = mix(parts, tide_readParts(tideWindows, nodes[i], layer), shares[i]);
    }
    vec4 factors = tide_getFactors(layer);
    vec2 amplitudes = vec2(length(parts.xy), length(parts.zw));
    result.height += dot(parts, factors);
    result.limit += dot(amplitudes, vec2(length(factors.xy), length(factors.zw)));
    result.sum += amplitudes.x + amplitudes.y;
    if (layer == 0) result.m2 = parts.xy;
  }
  return result;
}

// Color at a position from 0 to 1.
vec3 tide_getPaletteColor(vec4 palette[5], float position) {
  float scaled = clamp(4.0 * position, 0.0, 4.0);
  int i = min(3, int(scaled));
  return mix(palette[i].rgb, palette[i + 1].rgb, scaled - float(i));
}

// A thin line at each whole number, from 0 to 1. The second value is the change in one pixel.
float tide_getLine(float value, float change) {
  // An area with only one value has no line.
  if (change < 1e-6) return 0.0;
  float distance = abs(fract(value - 0.5) - 0.5) / change;
  // Lines that are too near to each other have no use.
  return (1.0 - smoothstep(0.2, 1.2, distance)) * (1.0 - smoothstep(0.1, 0.3, change));
}

// A thin line at each twelfth of the period of M2.
float tide_getHourLine(vec2 m2) {
  float hour = atan(m2.y, m2.x) * 1.9098593;
  // The opposite phase has its jump from 6 to -6 at another place.
  float opposite = atan(-m2.y, -m2.x) * 1.9098593;
  return tide_getLine(hour, min(fwidth(hour), fwidth(opposite)));
}

// Part of the period of M2 since the last high water, from 0 to 1.
float tide_getAge(vec2 m2) {
  vec2 now = normalize(tide_getFactors(0).xy);
  float angle = atan(now.y * m2.x - now.x * m2.y, dot(now, m2));
  return fract(angle / 6.2831853);
}

vec3 tide_getLandColor(float elevation) {
  vec3 low = mix(vec3(0.30, 0.31, 0.27), vec3(0.40, 0.39, 0.33), smoothstep(0.0, 1000.0, elevation));
  vec3 high = mix(vec3(0.52, 0.50, 0.44), vec3(0.74, 0.73, 0.70), smoothstep(2000.0, 5000.0, elevation));
  return mix(low, high, smoothstep(700.0, 2800.0, elevation));
}

vec3 tide_getHeightColor(float height) {
  vec3 color = tide_getPaletteColor(tide.tidePalette, 0.5 * height / tide.limit + 0.5);
  float line = height / tide.contourStep;
  return mix(color, vec3(1.0), 0.22 * tide_getLine(line, fwidth(line)));
}

vec3 tide_getRangeColor(Tide state) {
  vec3 color = tide_getPaletteColor(tide.rangePalette, state.limit / tide.limit);
  // The data have steps of 5 mm, so the phase of a small M2 has a large error. It gets no lines.
  float share = smoothstep(0.01, 0.02, length(state.m2));
  vec2 m2 = share > 0.0 ? state.m2 : vec2(1.0, 0.0);
  vec3 lined = mix(color, vec3(1.0), 0.35 * share * tide_getHourLine(m2));
  // High water is a bright line with a tail of one hour.
  return mix(lined, vec3(1.0, 0.86, 0.62), 0.85 * share * exp(-24.0 * tide_getAge(m2)));
}

vec3 tide_getColor(sampler2D image, vec2 uv) {
  vec3 ground = tide_getGround(image, uv);
  float shade = tide_getShade(ground.yz, vLngLat.y);
  Tide state = tide_getTide();
  vec3 sea = tide.showsRange > 0.5 ? tide_getRangeColor(state) : tide_getHeightColor(state.height);
  // A sea without tidal constants, for example the Caspian Sea.
  if (state.sum < ${SMALLEST_TIDE}) sea = vec3(${NO_DATA_COLOR.join()});
  vec3 land = tide_getLandColor(ground.x) * shade;
  float rise = ground.x - ${LAND_ELEVATION};
  float coast = clamp(0.5 - rise / max(fwidth(ground.x), 1e-3), 0.0, 1.0);
  return mix(land, sea * mix(1.0, shade, 0.35), coast);
}
`;

/** A terrain image with the colors of the tide. */
class TideBitmapLayer extends BitmapLayer {
  /** Name for deck.gl. */
  static layerName = 'TideBitmapLayer';
  /** `getTide` returns the uniforms and textures of the tide. */
  static defaultProps = {getTide: {type: 'function', value: null}};

  /** Return the shaders of the bitmap with the color of the tide. */
  getShaders() {
    const shaders = super.getShaders();
    return {
      ...shaders,
      modules: [...shaders.modules, tideUniforms],
      inject: {
        ...shaders.inject,
        'vs:#decl': 'out vec2 vLngLat;',
        'vs:#main-end': 'vLngLat = geometry.worldPosition.xy;',
        'fs:#decl': TIDE_FUNCTIONS,
        'fs:#main-end': 'fragColor = vec4(tide_getColor(bitmapTexture, uv), 1.0);'
      }
    };
  }

  /** Set the uniforms if they are new. This saves most of the time of a frame with many tiles. */
  draw(options) {
    const {getTide, texelDegrees} = this.props;
    const tide = getTide();
    if (this.state.model && this.state.tide !== tide) {
      this.state.model.shaderInputs.setProps({tide: {...tide, texelDegrees}});
      this.state.tide = tide;
    }
    super.draw(options);
  }
}

/** Properties of all terrain images. A mean of two pixels has no meaning, so there are no mipmaps. */
const IMAGE_PROPS = {
  data: null,
  textureParameters: {minFilter: 'nearest', magFilter: 'nearest', mipmapFilter: 'none'}
};

/**
 * Create the surface below the tiles from an image of the whole Earth. It fills the poles, and the
 * globe while the tiles load.
 * @param {() => object} getTide - Uniforms and textures. A change gives a new object.
 * @param {{width: number, height: number, data: Uint8Array}} image - See `createReliefImage`.
 */
export function createBaseSurface(getTide, image) {
  return new TideBitmapLayer({
    ...IMAGE_PROPS,
    id: 'base',
    image,
    bounds: [
      [-180, -90, BASE_ALTITUDE],
      [-180, 90, BASE_ALTITUDE],
      [180, 90, BASE_ALTITUDE],
      [180, -90, BASE_ALTITUDE]
    ],
    texelDegrees: 360 / image.width,
    getTide
  });
}

/**
 * Create the surface of the globe from terrain tiles.
 * @param {() => object} getTide - Uniforms and textures. A change gives a new object.
 * @param {object} callbacks - `onTileLoad`, `onTileUnload` and `onViewportLoad` of the `TileLayer`.
 */
export function createTileSurface(getTide, callbacks) {
  return new TileLayer({
    id: 'surface',
    data: TERRAIN_URL,
    tileSize: 256,
    maxZoom: 12,
    debounceTime: 150,
    ...callbacks,
    loadOptions: {imagebitmap: {colorSpaceConversion: 'none', premultiplyAlpha: 'none'}},
    renderSubLayers: ({data, tile, ...props}) => {
      if (!data) return null;
      const {west, south, east, north} = tile.bbox;
      return new TideBitmapLayer(props, {
        ...IMAGE_PROPS,
        image: data,
        bounds: [west, south, east, north],
        // The rows of a tile have equal steps in Web Mercator.
        _imageCoordinateSystem: 'cartesian',
        texelDegrees: (east - west) / 256,
        getTide
      });
    }
  });
}

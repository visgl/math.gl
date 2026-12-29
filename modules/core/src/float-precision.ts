// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors

/**
 * Float64 to float32 helpers for large-coordinate rendering.
 *
 * Applications keep positions in float64 (JavaScript numbers). The GPU gets float32 values
 * relative to an origin that follows the viewer. Each function rounds with `Math.fround`
 * (IEEE 754 round to nearest, ties to even). For the high/low split, use `fp64ify` and
 * `fp64LowPart` from `@luma.gl/shaders`.
 */
import type {NumericArray} from './types';

/** Exponent of the smallest positive normal float32 value, 2^-126. */
const FLOAT32_MIN_EXPONENT = -126;
/** Scratch view to read the bits of a float64 value. It is created on first use. */
let float64View: DataView | undefined;

/**
 * Rounds a number to float32.
 * @param value - The number to round.
 * @param name - The name of the value in the error message.
 * @returns `Math.fround(value)`.
 * @throws RangeError if `value` is not finite, or if it rounds to an infinite float32.
 */
function roundToFloat32(value: number, name: string): number {
  const rounded = Math.fround(value);
  if (!Number.isFinite(rounded)) {
    throw new RangeError(`${name} must be a finite number in float32 range, got ${value}`);
  }
  return rounded;
}

/**
 * Checks that every value of an array is finite.
 * @param values - The values to check.
 * @param name - The name of the array in the error message.
 * @throws RangeError if a value is not finite.
 */
function checkFinite(values: ArrayLike<number>, name: string): void {
  for (let i = 0; i < values.length; i++) {
    if (!Number.isFinite(values[i])) {
      throw new RangeError(`${name}[${i}] must be a finite number, got ${values[i]}`);
    }
  }
}

/**
 * Checks that an array can hold any number with no rounding to an integer or to float16.
 * @param values - The array to check.
 * @param name - The name of the array in the error message.
 * @param allowFloat32 - Whether a `Float32Array` is accepted.
 * @throws RangeError if `values` is a typed array of another element type.
 */
function checkFloatStorage(values: ArrayLike<number>, name: string, allowFloat32: boolean): void {
  if (!ArrayBuffer.isView(values)) {
    return;
  }
  // Read the type tag, not instanceof, so that arrays from another realm (an iframe or a Node VM)
  // are accepted.
  const type = Object.prototype.toString.call(values).slice(8, -1);
  if (type !== 'Float64Array' && !(allowFloat32 && type === 'Float32Array')) {
    const accepted = allowFloat32
      ? 'an array, a Float32Array or a Float64Array'
      : 'an array or a Float64Array';
    throw new RangeError(`${name} must be ${accepted}`);
  }
}

/**
 * Returns the spacing of the float32 values at the magnitude of `value`: the distance from
 * `|value|` to the next larger float32 value when `|value|` is a float32 value.
 *
 * For `2^e <= |value| < 2^(e+1)` the spacing is `2^(e-23)`. Below `2^-126` it is `2^-149`.
 * Rounding to float32 moves a value by at most half the spacing.
 *
 * @param value - Any number that rounds to a finite float32 value.
 * @returns The spacing, a power of two.
 * @throws RangeError if `value` is not finite or is outside the float32 range.
 */
export function getFloat32Spacing(value: number): number {
  roundToFloat32(value, 'value');
  // Read the exponent from the float64 bits: Math.log2 is not exact next to a power of two.
  float64View ??= new DataView(new ArrayBuffer(8));
  float64View.setFloat64(0, value);
  const exponent = ((float64View.getUint16(0) >> 4) & 0x7ff) - 1023;
  // Below 2^-126 (float32 subnormal values, and zero) the spacing stays 2^-149.
  return 2 ** (Math.max(exponent, FLOAT32_MIN_EXPONENT) - 23);
}

/** Options of {@link subtractOrigin}. */
export type SubtractOriginOptions = {
  /**
   * Number of array elements from one position to the next. The default is the length of the
   * origin. Elements after the first `origin.length` of each position are not read.
   */
  stride?: number;
  /**
   * Storage for the result, at least `count * origin.length` long, where `count` is
   * `positions.length / stride`. The default is a new `Float32Array`. It can be the same array as
   * `positions`, or start at the same element, to pack the result in place. It must not start
   * inside `positions` after its first element, because then a write can change a position that
   * is not read yet.
   */
  target?: Float32Array;
};

/**
 * Subtracts an origin from each position in float64, then rounds the result to float32.
 *
 * Each result component has an error of at most half of `getFloat32Spacing(position - origin)`,
 * plus one float64 rounding. Rounding the position and the origin to float32 first (the naive
 * way) moves each of them by up to half of `getFloat32Spacing(position)`, so their difference can
 * be off by a full spacing, plus a rounding of the difference. The gain is about
 * `|position| / |position - origin|`.
 *
 * @param positions - Positions, `stride` elements per position. The length must be a multiple
 *   of `stride`.
 * @param origin - The origin, 1 to 4 finite components, for example `[x, y, z]`.
 * @param options - The stride and the storage for the result.
 * @returns `count * origin.length` float32 values, packed with no gaps.
 * @throws RangeError if the origin is not finite or has a length outside 1 to 4, if the stride
 *   is not an integer of at least `origin.length`, if the length of `positions` is not a
 *   multiple of the stride, if `target` is too short or starts inside `positions` after its first
 *   element, or if a position is not finite or its
 *   difference from the origin is outside the float32 range. A thrown error can leave the
 *   earlier values written.
 */
export function subtractOrigin(
  positions: ArrayLike<number>,
  origin: ArrayLike<number>,
  options: SubtractOriginOptions = {}
): Float32Array {
  const size = origin.length;
  if (size < 1 || size > 4) {
    throw new RangeError(`origin must have 1 to 4 components, got ${size}`);
  }
  checkFinite(origin, 'origin');
  const stride = options.stride ?? size;
  if (!Number.isInteger(stride) || stride < size) {
    throw new RangeError(`stride must be an integer of at least ${size}, got ${stride}`);
  }
  if (positions.length % stride !== 0) {
    throw new RangeError(
      `positions.length (${positions.length}) must be a multiple of the stride (${stride})`
    );
  }
  const count = positions.length / stride;
  const target = options.target ?? new Float32Array(count * size);
  if (target.length < count * size) {
    throw new RangeError(`target must have at least ${count * size} elements`);
  }
  // Writes never pass reads of 4 bytes or more when target starts at or before positions.
  if (
    ArrayBuffer.isView(positions) &&
    positions.buffer === target.buffer &&
    target.byteOffset > positions.byteOffset &&
    target.byteOffset < positions.byteOffset + positions.byteLength
  ) {
    throw new RangeError('target must not start inside positions after its first element');
  }
  // The origin can be a part of target, so read it before the first write.
  const originValues = Array.from(origin);
  // Positions of less than 4 bytes in the same buffer: the writes would pass the reads.
  const source =
    ArrayBuffer.isView(positions) &&
    positions.buffer === target.buffer &&
    positions.byteLength < positions.length * Float32Array.BYTES_PER_ELEMENT
      ? Array.from(positions)
      : positions;
  for (let i = 0; i < count; i++) {
    for (let j = 0; j < size; j++) {
      const index = i * stride + j;
      target[i * size + j] = roundToFloat32(source[index] - originValues[j], `positions[${index}]`);
    }
  }
  return target;
}

/**
 * Converts an origin move into a float32 shift, and updates `remainder` with the part that
 * float32 cannot hold, for the next move.
 *
 * Use it for float32 state that you cannot compute again from float64 values after the origin
 * moves, for example particle or trail positions that stay on the GPU. Subtract `out` from that
 * state at each move. The function computes `delta = nextOrigin - previousOrigin + remainder` in
 * float64, sets `out = fround(delta)`, and sets `remainder = delta - out`. That subtraction is
 * exact. So, after any number of moves, the sum of all shifts plus `remainder` equals the total
 * origin move, apart from one float64 rounding per move. Without the remainder, each move adds
 * an error of up to half of `getFloat32Spacing(delta)`, and the errors add up.
 *
 * The state update itself (`state - out` in float32) still rounds once per move, by at most half
 * of `getFloat32Spacing` of the result. Keep the state near the origin to keep that small.
 *
 * Start with a remainder of zeros. Keep the same remainder array for all moves of one origin.
 *
 * @param out - Storage for the shift, at least `nextOrigin.length` long: an array, a
 *   `Float32Array` or a `Float64Array`. It can be the same array as `previousOrigin` or
 *   `nextOrigin`.
 * @param previousOrigin - The origin before the move, 1 to 4 finite components.
 * @param nextOrigin - The origin after the move, with the same number of components.
 * @param remainder - The carried part, with the same number of components, in float64. The
 *   function reads it and writes the new value into it. Use an array or a `Float64Array`: other
 *   typed arrays cannot hold the remainder.
 * @returns `out`.
 * @throws RangeError if a length is wrong, if an input value is not finite, if `out` or
 *   `remainder` is a typed array that cannot hold its values, or if the shift is outside the float32 range. A thrown error leaves `out`
 *   and `remainder` unchanged.
 */
export function updateOriginShift<T extends NumericArray>(
  out: T,
  previousOrigin: ArrayLike<number>,
  nextOrigin: ArrayLike<number>,
  remainder: NumericArray
): T {
  const size = nextOrigin.length;
  if (size < 1 || size > 4) {
    throw new RangeError(`nextOrigin must have 1 to 4 components, got ${size}`);
  }
  if (previousOrigin.length !== size || remainder.length !== size) {
    throw new RangeError(`previousOrigin and remainder must have ${size} components`);
  }
  if (out.length < size) {
    throw new RangeError(`out must have at least ${size} elements`);
  }
  checkFloatStorage(out, 'out', true);
  checkFloatStorage(remainder, 'remainder', false);
  checkFinite(previousOrigin, 'previousOrigin');
  checkFinite(nextOrigin, 'nextOrigin');
  checkFinite(remainder, 'remainder');
  // Compute every component first, so that an error leaves out and remainder unchanged, and so
  // that out can be one of the origins.
  const delta = [0, 0, 0, 0];
  const shift = [0, 0, 0, 0];
  for (let i = 0; i < size; i++) {
    delta[i] = nextOrigin[i] - previousOrigin[i] + remainder[i];
    shift[i] = roundToFloat32(delta[i], `shift[${i}]`);
  }
  for (let i = 0; i < size; i++) {
    out[i] = shift[i];
    remainder[i] = delta[i] - shift[i];
  }
  return out;
}

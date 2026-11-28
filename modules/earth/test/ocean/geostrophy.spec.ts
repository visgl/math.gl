// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import {expect, test} from 'vitest';
import {getGeostrophicVelocity} from '@math.gl/earth/ocean';
import reference from './data/geostrophic-reference.json';

// Controls: independent 40-digit Decimal evaluation (`generate-geostrophic-reference.py`).
// GSW-C has no geostrophic velocity, so there is no GSW comparator.

const OMEGA = 7.292115e-5;
const RADIUS = 6371000;

test('getGeostrophicVelocity matches the Decimal controls', () => {
  for (const control of reference.controls) {
    const result = getGeostrophicVelocity(
      reference.dynamicHeightA,
      reference.dynamicHeightB,
      control.positionA as [number, number],
      control.positionB as [number, number]
    );
    expect(result.velocity).toBeInstanceOf(Float64Array);
    expect(result.velocity.length).toBe(control.velocity.length);
    expect(result.midLongitude).toBeCloseTo(control.midLongitude, 12);
    expect(result.midLatitude).toBeCloseTo(control.midLatitude, 12);
    for (let index = 0; index < control.velocity.length; index++) {
      const expected = control.velocity[index];
      const error = Math.abs(result.velocity[index] - expected);
      expect(error).toBeLessThanOrEqual(1e-12 * Math.abs(expected));
    }
  }
});

test('getGeostrophicVelocity is zero for equal dynamic heights', () => {
  const psi = [0, 1.5, 3, 4.2];
  const result = getGeostrophicVelocity(psi, psi, [0, 45], [1, 45]);
  expect(Array.from(result.velocity)).toEqual([0, 0, 0, 0]);
});

test('getGeostrophicVelocity gives the closed form for a unit difference', () => {
  const result = getGeostrophicVelocity([0, 0], [1, 1], [0, 45], [1, 45]);
  const f = 2 * OMEGA * Math.sin(Math.PI / 4);
  const dLon = Math.PI / 180;
  const a = Math.cos(Math.PI / 4) ** 2 * Math.sin(dLon / 2) ** 2;
  const distance = 2 * RADIUS * Math.asin(Math.sqrt(a));
  expect(result.velocity[0]).toBeCloseTo(1 / (f * distance), 12);
  expect(result.midLongitude).toBe(0.5);
  expect(result.midLatitude).toBe(45);
});

test('getGeostrophicVelocity is positive to the left of A to B in the north', () => {
  expect(getGeostrophicVelocity([0, 0], [1, 1], [0, 30], [1, 30]).velocity[0]).toBeGreaterThan(0);
  expect(getGeostrophicVelocity([0, 0], [1, 1], [0, -30], [1, -30]).velocity[0]).toBeLessThan(0);
});

test('getGeostrophicVelocity wraps the mid longitude across the antimeridian', () => {
  expect(getGeostrophicVelocity([0, 0], [1, 1], [179.5, 10], [-179.5, 10]).midLongitude).toBe(180);
});

test('getGeostrophicVelocity rejects invalid input', () => {
  expect(() => getGeostrophicVelocity([0, 0], [1, 1], [0, 0.4], [1, 0.6])).toThrow(RangeError);
  expect(() => getGeostrophicVelocity([0, 1, 2], [0, 1, 2, 3], [0, 30], [1, 30])).toThrow(
    RangeError
  );
  expect(() => getGeostrophicVelocity([0, 1, NaN], [0, 1, 2], [0, 30], [1, 30])).toThrow(/index 2/);
  expect(() => getGeostrophicVelocity([0, 1], [0, 1], [0, 30], [0, 30])).toThrow(RangeError);
  expect(() => getGeostrophicVelocity([0, 0], [1, 1], [0, 95], [1, 30])).toThrow(RangeError);
  expect(() => getGeostrophicVelocity([0, 0], [1, 1], [0, 30], [Infinity, 30])).toThrow(RangeError);
});

test('getGeostrophicVelocity rejects fewer than 2 levels', () => {
  expect(() => getGeostrophicVelocity([], [], [0, 30], [1, 30])).toThrow(/at least 2 levels/);
  expect(() => getGeostrophicVelocity([0], [1], [0, 30], [1, 30])).toThrow(/at least 2 levels/);
});

test('getGeostrophicVelocity rejects positions closer than 1 mm', () => {
  expect(() => getGeostrophicVelocity([0, 1], [1, 2], [0, 90], [90, 90])).toThrow(
    /different points/
  );
  expect(() => getGeostrophicVelocity([0, 1], [1, 2], [0, 30], [360, 30])).toThrow(
    /different points/
  );
});

test('getGeostrophicVelocity normalizes the mid longitude across the antimeridian', () => {
  // B unwraps to -180.5, the mean is -180, which normalizes to 180.
  const result = getGeostrophicVelocity([0, 0], [1, 1], [-179.5, 10], [179.5, 10]);
  expect(result.midLongitude).toBe(180);
});

test('getGeostrophicVelocity accepts a mean latitude of exactly 1 degree', () => {
  const result = getGeostrophicVelocity([0, 0], [1, 1], [0, 1], [1, 1]);
  expect(result.midLatitude).toBe(1);
  expect(Number.isFinite(result.velocity[0])).toBe(true);
});

test('getGeostrophicVelocity unwraps a difference of exactly 180 degrees westward', () => {
  expect(getGeostrophicVelocity([0, 0], [1, 1], [0, 30], [180, 30]).midLongitude).toBe(-90);
  // A difference of -180 stays; B is already at the western edge of the window.
  expect(getGeostrophicVelocity([0, 0], [1, 1], [180, 30], [0, 30]).midLongitude).toBe(90);
});

test('getGeostrophicVelocity accepts readonly positions', () => {
  const a = [0, 30] as const;
  const b = [1, 30] as const;
  expect(getGeostrophicVelocity([0, 0], [1, 1], a, b).midLatitude).toBe(30);
});

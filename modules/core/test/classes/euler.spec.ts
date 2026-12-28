// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors

import {test, expect} from 'vitest';
import {Euler, Matrix4, Quaternion, Pose, equals} from '@math.gl/core/matrix';

const DEGREE_TO_RADIANS = Math.PI / 180;

function extendToMatrix4(arr) {
  const matrix4 = new Matrix4();
  matrix4.setRowMajor(
    arr[0],
    arr[1],
    arr[2],
    0,
    arr[3],
    arr[4],
    arr[5],
    0,
    arr[6],
    arr[7],
    arr[8],
    0,
    0,
    0,
    0,
    1
  );

  return matrix4;
}

test('Euler#import', () => {
  expect(typeof Euler).toBe('function');
});

test('Euler#construct and Array.isArray check', () => {
  expect(Array.isArray(new Euler())).toBeTruthy();
});

test('Euler#coverage', () => {
  let result = new Euler().fromRollPitchYaw(0, 0, 0);
  expect(result).toBeTruthy();
  result = new Euler().fromRotationMatrix(Matrix4.IDENTITY);
  expect(result).toBeTruthy();

  const euler = new Euler();

  euler.x = euler.y;
  euler.y = euler.z;
  euler.z = euler.x;

  euler.beta = euler.alpha;
  euler.gamma = euler.beta;
  euler.alpha = euler.gamma;

  expect(euler.alpha >= 0).toBeTruthy();
  expect(euler.beta >= 0).toBeTruthy();
  expect(euler.gamma >= 0).toBeTruthy();

  euler.phi = euler.theta;
  euler.theta = euler.psi;
  euler.psi = euler.phi;

  euler.order = 'xyz';
  euler.order = euler.order;
  expect(euler.order).toBe('xyz');

  euler.copy([0, 0, 0, 1]);

  euler.to([0, 0, 0, 0]);
  euler.toArray4([0, 0, 0, 0]);
  euler.toVector3([0, 0, 0]);
});

test('Euler preserves the numeric rotation order in its array representation', () => {
  const orders = ['zyx', 'yxz', 'xzy', 'zxy', 'yzx', 'xyz'] as const;
  for (const [index, order] of orders.entries()) {
    const euler = new Euler(1, 2, 3, order);
    expect(euler.toArray4()).toEqual([1, 2, 3, index]);
    expect(new Euler().copy([1, 2, 3, index]).order).toBe(order);
  }
});

test('Euler#fromArray reads the order of the selected rotation', () => {
  const packed = new Float64Array(8);
  new Euler(0, 0, 0, 'zyx').toArray4(packed);
  const source = new Euler(0.5, 1, -0.25, 'xyz');
  source.toArray4(packed, 4);

  const restored = new Euler().fromArray(packed, 4);
  expect(restored.order).toBe('xyz');
  expect(equals(restored.getRotationMatrix(), source.getRotationMatrix())).toBe(true);
});

test('Euler#fromArray keeps the current order when only three angles remain', () => {
  const euler = new Euler(0, 0, 0, 'yxz');
  euler.fromArray([0, 0, 0, 5, 1, 2, 3], 4);
  expect(euler.toArray()).toEqual([1, 2, 3]);
  expect(euler.order).toBe('yxz');
});

test('Euler#fromQuaternion supports every rotation order', () => {
  const angles = [30 * DEGREE_TO_RADIANS, 45 * DEGREE_TO_RADIANS, 60 * DEGREE_TO_RADIANS];
  const orders = ['xyz', 'yxz', 'zxy', 'zyx', 'yzx', 'xzy'] as const;

  for (const order of orders) {
    const source = new Euler(angles[0], angles[1], angles[2], order);
    const quaternion = new Quaternion().fromEuler(source);
    const result = new Euler(0, 0, 0, order).fromQuaternion(quaternion);

    expect(result.order).toBe(order);
    expect(equals(result.getRotationMatrix(), source.getRotationMatrix())).toBe(true);
  }
});

test('Euler#fromQuaternion maps a zero-length quaternion to the identity rotation', () => {
  for (const order of ['xyz', 'yxz', 'zxy', 'zyx', 'yzx', 'xzy'] as const) {
    const result = new Euler(1, 2, 3, order).fromQuaternion([0, 0, 0, 0]);
    expect(result.order).toBe(order);
    // -0 and 0 both mean no rotation, so compare with == rather than toEqual
    expect(result.toArray().every(angle => angle === 0)).toBe(true);
  }
});

// Index of the angle that each order extracts first (the middle rotation), which locks at +-90 degrees.
const MIDDLE_ANGLE: Record<string, number> = {xyz: 1, yxz: 0, zxy: 0, zyx: 1, yzx: 2, xzy: 2};

test('Euler covers singular rotation matrices and invalid input paths', () => {
  for (const [order, middle] of Object.entries(MIDDLE_ANGLE)) {
    for (const sign of [1, -1]) {
      const angles = [0.3, -1.1, 0.7];
      angles[middle] = (sign * Math.PI) / 2;
      const source = new Euler(angles[0], angles[1], angles[2], order as never);
      const result = new Euler().fromRotationMatrix(source.getRotationMatrix(), order as never);
      expect(result.order).toBe(order);
      expect(result[middle]).toBe((sign * Math.PI) / 2);
      expect(equals(result.getRotationMatrix(), source.getRotationMatrix())).toBe(true);
    }
  }
  expect(() => new Euler().fromRotationMatrix(Matrix4.IDENTITY, 'invalid' as never)).toThrow(
    /Unknown Euler angle order/
  );
  expect(() => new Euler().fromObject({})).toThrow(/not implemented/);
});

test('Euler#fromRotationMatrix keeps rotations close to gimbal lock', () => {
  for (const [order, middle] of Object.entries(MIDDLE_ANGLE)) {
    for (const offset of [1e-3, 1e-4, 1e-6]) {
      const angles = [0.3, -1.1, 0.7];
      angles[middle] = Math.PI / 2 - offset;
      const source = new Euler(angles[0], angles[1], angles[2], order as never);
      const result = new Euler().fromRotationMatrix(source.getRotationMatrix(), order as never);
      expect(equals(result.getRotationMatrix(), source.getRotationMatrix())).toBe(true);
    }
  }
});

test('Euler#fromQuaternion normalizes Float32Array inputs near gimbal lock', () => {
  // Float32Array.of() truncates to float32 precision, leaving the quaternion
  // slightly off unit length. Without double-precision renormalization the
  // coupled outer-rotation error reaches ~0.985; with it the error is <1e-7.
  const q = Float32Array.of(
    0.45553070306777954,
    -0.45553070306777954,
    -0.5408250689506531,
    0.5408250689506531
  );
  const source = new Euler(0.3, -1.1, -Math.PI / 2, 'yzx');
  const result = new Euler().fromQuaternion(q, 'yzx');
  expect(equals(result.getRotationMatrix(), source.getRotationMatrix())).toBe(true);
});

test('Euler.fromQuaternion', () => {
  // transformMatrix result from https://www.wolframalpha.com/input/?i=quaternion:
  const testCases = [
    {
      quaternion: new Quaternion(
        -0.49561769378289866,
        -0.5043442292812725,
        -0.5043442292812726,
        0.49561769378289866
      ),
      transformMatrix: extendToMatrix4([
        -0.017452406437283, 0.999847695156391, 10e-15, 10e-15, 10e-15, 1.0, 0.999847695156391,
        0.017452406437283, 10e-15
      ])
    },
    {
      quaternion: new Quaternion(
        -0.09229595564125728,
        0.4304593345768794,
        0.560985526796931,
        0.7010573846499779
      ),
      transformMatrix: extendToMatrix4([
        0.1e-14, -0.86602540378444, 0.5, 0.70710678118655, 0.35355339059327, 0.61237243569579,
        -0.70710678118655, 0.35355339059327, 0.61237243569579
      ])
    },
    {
      quaternion: new Quaternion(
        -0.13640420781001386,
        0.5381614474482503,
        0.2687711688270994,
        0.7871074941705494
      ),
      transformMatrix: extendToMatrix4([
        0.27628863057544, -0.56991857422771, 0.77385877998831, 0.27628863057544, 0.81831190179808,
        0.50401411090402, -0.92050485345244, 0.07455501408938, 0.38355229714425
      ])
    }
  ];

  const eulers = testCases.map(tc => new Euler().fromQuaternion(tc.quaternion));
  const results = eulers.map(e => {
    const pose = new Pose({yaw: e.yaw, pitch: e.pitch, roll: e.roll});
    return pose.getTransformationMatrix();
  });

  results.every((result, i) =>
    expect(equals(result, testCases[i].transformMatrix), 'Euler.fromQuaternion OK').toBe(true)
  );
});

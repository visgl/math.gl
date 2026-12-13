// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import {expect, test} from 'vitest';
import {Matrix4} from '@math.gl/core/matrix';
import {LatheGeometry} from '@math.gl/geometry/primitives';
import {
  computeVertexNormals,
  computeVertexTangents,
  transformGeometry,
  mergeGeometries,
  weldGeometry,
  getDegenerateTriangles
} from '@math.gl/geometry/processing';
import type {GeometryInput} from '@math.gl/geometry/processing';
test('mesh utilities accept topology from geometry generators', () => {
  const geometry = new LatheGeometry({
    points: [
      [1, 0],
      [1, 1]
    ],
    segments: 4
  });
  const vertexCount = values(geometry).length / 3;
  const indices = geometry.indices.value;
  const merged = mergeGeometries([geometry, geometry]);
  expect(merged.topology).toBe('triangle-list');
  expect(merged.indices).toEqual(
    Uint32Array.from([...indices, ...indices.map(index => index + vertexCount)])
  );
  expect(transformGeometry(geometry, new Matrix4()).topology).toBe('triangle-list');
  expect(weldGeometry(geometry).geometry.topology).toBe('triangle-list');
  expect(getDegenerateTriangles(geometry)).toEqual(new Uint32Array());
  expect(computeVertexNormals(geometry)).toHaveLength(vertexCount * 3);
});

const triangle = (): GeometryInput => ({
  topology: 'triangle-list',
  attributes: {
    POSITION: {size: 3, value: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0])}
  }
});
function values(geometry: GeometryInput, name = 'POSITION'): number[] {
  return Array.from(geometry.attributes[name].value);
}

test('affine transformations copy inputs and preserve fractional coordinates from integer sources', () => {
  const input = triangle(),
    before = values(input);
  const output = transformGeometry(input, new Matrix4().translate([2, 3, 4]).scale([2, 3, 4]));
  expect(values(output)).toEqual([2, 3, 4, 4, 3, 4, 2, 6, 4]);
  expect(values(input)).toEqual(before);
  expect(output.indices).toEqual(new Uint32Array([0, 1, 2]));
  input.attributes.POSITION.value = new Int16Array(before);
  expect(values(transformGeometry(input, new Matrix4().translate([0.5, 0, 0])))[0]).toBe(0.5);
});

test('nonuniform normal transforms, tangent orthogonalization and reflections are consistent', () => {
  const input = triangle();
  input.attributes.NORMAL = {
    size: 3,
    value: new Float32Array([1, 1, 0, 1, 1, 0, 1, 1, 0])
  };
  input.attributes.TANGENT = {
    size: 4,
    value: new Float32Array([1, -1, 0, 1, 1, -1, 0, 1, 1, -1, 0, 1])
  };
  const scaled = transformGeometry(input, new Matrix4().scale([2, 1, 1]));
  const normals = values(scaled, 'NORMAL'),
    tangents = values(scaled, 'TANGENT');
  expect(normals[0]).toBeCloseTo(1 / Math.sqrt(5));
  expect(normals[1]).toBeCloseTo(2 / Math.sqrt(5));
  expect(normals[0] * tangents[0] + normals[1] * tangents[1]).toBeCloseTo(0);
  const reflected = transformGeometry(input, new Matrix4().scale([-1, 1, 1]));
  expect(reflected.indices).toEqual(new Uint32Array([0, 2, 1]));
  expect(values(reflected, 'TANGENT')[3]).toBe(-1);
  expect(() => transformGeometry(input, new Matrix4().scale([0, 1, 1]))).toThrow(/invertible/);
});

test('merging offsets indices, retains attribute types, and supports legacy values', () => {
  const a = triangle(),
    b = triangle();
  b.attributes.POSITION = {size: 3, values: b.attributes.POSITION.value};
  const output = mergeGeometries([a, b]);
  expect(output.indices).toEqual(new Uint32Array([0, 1, 2, 3, 4, 5]));
  expect(output.attributes.POSITION.value).toBeInstanceOf(Float32Array);
  expect(values(output)).toEqual([...values(a), ...values(a)]);
  expect(() => mergeGeometries([])).toThrow();
  b.attributes.COLOR = {size: 3, value: new Float32Array(9)};
  expect(() => mergeGeometries([a, b])).toThrow(/names/);
});

test('welding preserves UV seams and normal discontinuities while returning provenance', () => {
  const input: GeometryInput = {
    topology: 'triangle-list',
    attributes: {
      POSITION: {
        size: 3,
        value: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0])
      },
      TEXCOORD_0: {
        size: 2,
        value: new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1])
      }
    }
  };
  const result = weldGeometry(input);
  expect(result.removedVertices).toBe(3);
  expect(result.vertexMap).toEqual(new Uint32Array([0, 1, 2, 0, 1, 2]));
  expect(result.geometry.indices).toEqual(new Uint32Array([0, 1, 2, 0, 1, 2]));
  input.attributes.TEXCOORD_0.value[6] = 0.5;
  expect(weldGeometry(input).removedVertices).toBe(2);
  input.attributes.NORMAL = {
    size: 3,
    value: new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, -1, 0, 0, -1])
  };
  expect(weldGeometry(input).removedVertices).toBe(0);
});

test('position-grid welding is opt-in and preserves the first tuple', () => {
  const input: GeometryInput = {
    topology: 'triangle-list',
    attributes: {
      POSITION: {
        size: 3,
        value: new Float64Array([0.01, 0, 0, 0.02, 0, 0, 1, 0, 0])
      }
    }
  };
  expect(weldGeometry(input).removedVertices).toBe(0);
  const output = weldGeometry(input, {positionGridSize: 0.1});
  expect(output.removedVertices).toBe(1);
  expect(values(output.geometry)[0]).toBe(0.01);
  expect(getDegenerateTriangles(output.geometry)).toEqual(new Uint32Array([0]));
});

test('degenerate detection uses filled area and returns original triangle numbers', () => {
  const input = triangle();
  input.indices = new Uint32Array([0, 1, 2, 0, 0, 1]);
  expect(getDegenerateTriangles(input)).toEqual(new Uint32Array([1]));
  expect(getDegenerateTriangles(input, 0.5)).toEqual(new Uint32Array([0, 1]));
  expect(
    getDegenerateTriangles(transformGeometry(triangle(), new Matrix4().scale([0, 1, 1])))
  ).toEqual(new Uint32Array([0]));
});

test('invalid topology, attribute layouts, indices and transforms are rejected', () => {
  const bad = triangle();
  bad.topology = 'triangle-strip';
  expect(() => weldGeometry(bad)).toThrow();
  const input = triangle();
  input.indices = new Uint32Array([0, 1, 3]);
  expect(() => getDegenerateTriangles(input)).toThrow();
  delete input.indices;
  input.attributes.NORMAL = {size: 3, value: new Float32Array(6)};
  expect(() => mergeGeometries([input])).toThrow();
  expect(() => transformGeometry(triangle(), new Matrix4().perspective({fovy: 1}))).toThrow(
    /affine/
  );
  expect(() => weldGeometry(triangle(), {positionGridSize: -1})).toThrow();
  expect(() => getDegenerateTriangles(triangle(), NaN)).toThrow();
});

test('extreme invertible scales preserve normals, tangents and reflection winding', () => {
  const input = triangle();
  input.attributes.NORMAL = {
    size: 3,
    value: new Float64Array([1, 1, 1, 1, 1, 1, 1, 1, 1])
  };
  input.attributes.TANGENT = {
    size: 4,
    value: new Float64Array([1, -1, 0, 1, 1, -1, 0, 1, 1, -1, 0, 1])
  };
  for (const scale of [
    [1e-200, 1e-200, 1e200],
    [1e200, 1e200, 1e-200],
    [-1e-200, 1e-200, 1e200]
  ]) {
    const output = transformGeometry(input, new Matrix4().scale(scale));
    const n = values(output, 'NORMAL').slice(0, 3);
    const t = values(output, 'TANGENT').slice(0, 3);
    expect(n.every(Number.isFinite)).toBe(true);
    expect(Math.hypot(...n)).toBeCloseTo(1);
    expect(Math.hypot(...t)).toBeCloseTo(1);
    expect(n.reduce((sum, v, i) => sum + v * t[i], 0)).toBeCloseTo(0);
    if (scale[0] < 0) {
      expect(n[0]).toBeCloseTo(-1 / Math.sqrt(2));
      expect(output.indices).toEqual(new Uint32Array([0, 2, 1]));
      expect(values(output, 'TANGENT')[3]).toBe(-1);
    }
  }
});

test('degenerate area checks avoid cross-product overflow and underflow', () => {
  const mesh = (positions: number[]): GeometryInput => ({
    topology: 'triangle-list',
    attributes: {POSITION: {size: 3, value: new Float64Array(positions)}}
  });
  expect(getDegenerateTriangles(mesh([0, 0, 0, 1e155, 1e155, 0, 2e155, 2e155, 0]))).toEqual(
    new Uint32Array([0])
  );
  expect(getDegenerateTriangles(mesh([0, 0, 0, 1e155, 0, 0, 0, 1e155, 0]))).toEqual(
    new Uint32Array()
  );
  expect(getDegenerateTriangles(mesh([-1e308, 0, 0, 1e308, 0, 0, 0, 0, 0]))).toEqual(
    new Uint32Array([0])
  );
  const tiny = mesh([0, 0, 0, 1e-200, 0, 0, 0, 1e-200, 0]);
  expect(getDegenerateTriangles(tiny)).toEqual(new Uint32Array());
  expect(getDegenerateTriangles(tiny, 1e-300)).toEqual(new Uint32Array([0]));
});

test('area fallback retains tiny components of extremely anisotropic triangles', () => {
  const mesh: GeometryInput = {
    topology: 'triangle-list',
    attributes: {
      POSITION: {
        size: 3,
        value: new Float64Array([0, 0, 0, 1e200, 1e-130, 0, 2e200, 3e-130, 0])
      }
    }
  };
  expect(getDegenerateTriangles(mesh)).toEqual(new Uint32Array());
  expect(getDegenerateTriangles(mesh, 1e69)).toEqual(new Uint32Array());
  expect(getDegenerateTriangles(mesh, 1e70)).toEqual(new Uint32Array([0]));
  const tiny: GeometryInput = {
    topology: 'triangle-list',
    attributes: {
      POSITION: {
        size: 3,
        value: new Float64Array([0, 0, 0, Number.MIN_VALUE, 0, 0, 0, Number.MIN_VALUE, 0])
      }
    }
  };
  expect(getDegenerateTriangles(tiny)).toEqual(new Uint32Array());
  expect(getDegenerateTriangles(tiny, Number.MIN_VALUE)).toEqual(new Uint32Array([0]));
});

test('vertex tangents support indexed and unindexed triangles and mirrored UVs', () => {
  const input = triangle();
  input.attributes['NORMAL'] = {size: 3, value: new Float32Array([0, 0, 2, 0, 0, 2, 0, 0, 2])};
  input.attributes['TEXCOORD_0'] = {size: 2, value: new Float32Array([0, 0, 1, 0, 0, 1])};
  expect(computeVertexTangents(input)).toEqual(
    new Float32Array([1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1])
  );
  input.indices = new Uint16Array([0, 1, 2]);
  input.attributes['TEXCOORD_0'].value[2] = -1;
  expect(computeVertexTangents(input)).toEqual(
    new Float32Array([-1, 0, 0, -1, -1, 0, 0, -1, -1, 0, 0, -1])
  );
  expect(input.attributes['TANGENT']).toBeUndefined();
  input.attributes['TEXCOORD_0'].value.fill(0);
  expect(computeVertexTangents(input)).toEqual(
    new Float32Array([0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1])
  );
});

test('vertex tangents reject opposite handedness at a shared vertex', () => {
  const input = triangle();
  input.attributes['POSITION'].value = new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0, 0, -1, 0]);
  input.attributes['NORMAL'] = {
    size: 3,
    value: new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1])
  };
  input.attributes['TEXCOORD_0'] = {size: 2, value: new Float32Array([0, 0, 1, 0, 0, 1, 0, 1])};
  input.indices = new Uint16Array([0, 1, 2, 1, 0, 3]);
  expect(() => computeVertexTangents(input)).toThrow(/opposite tangent handedness/);
});

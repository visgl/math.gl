// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import {expect, test} from 'vitest';
import {
  FullProjectionEngine,
  obliqueTransformation,
  projectionEngine
} from '@math.gl/geospatial/projection';
import {
  createProjectionEngine,
  createProjectionDescriptor
} from '@math.gl/geospatial/projection-core';
import {
  LazyProjectionEngine,
  lazyProjectionEngine
} from '@math.gl/geospatial/projection-projections-lazy';
import {mercator} from '@math.gl/geospatial/projection-projections-merc';
import {ProjectionAnalysis, createProjectionFactors} from '@math.gl/geospatial/projection-analysis';
import {createSpatialReference, getCRSSignature} from '@math.gl/geospatial/crs';
import {geographicJSON} from '../fixtures/crs-datums';

// Independent WGS84 curvature radii (metres per radian).
function wgs84Radii(latitude: number) {
  const a = 6378137,
    f = 1 / 298.257223563,
    es = f * (2 - f);
  const phi = (latitude * Math.PI) / 180;
  const d = 1 - es * Math.sin(phi) ** 2;
  return [(a * Math.cos(phi)) / Math.sqrt(d), (a * (1 - es)) / d ** 1.5];
}

const definitions = [
  'WGS84',
  'EPSG:4978',
  '+proj=eqearth +ellps=WGS84',
  'EPSG:3857',
  '+proj=eqc +ellps=WGS84',
  '+proj=tmerc +lon_0=9 +ellps=WGS84',
  '+proj=etmerc +lon_0=9 +ellps=WGS84',
  'EPSG:32632',
  '+proj=aea +lat_1=20 +lat_2=50 +ellps=WGS84',
  '+proj=lcc +lat_1=20 +lat_2=50 +ellps=WGS84',
  '+proj=stere +lat_0=90 +ellps=WGS84'
];

test.each(definitions)('retrieves prepared CRS conversions for %s', async definition => {
  const descriptor = await projectionEngine.getCRS(definition);
  const point = [12, 40, 123, 8];
  const projected = descriptor.converter.WGS84.from(point);
  expect(projected).not.toBeInstanceOf(Promise);
  const restored = descriptor.converter.WGS84.to(projected);
  expect(restored[0]).toBeCloseTo(point[0], 6);
  expect(restored[1]).toBeCloseTo(point[1], 6);
  expect(restored[2]).toBeCloseTo(point[2], 5);
  expect(restored[3]).toBe(8);
  expect(point).toEqual([12, 40, 123, 8]);
  const output = new Float64Array(4);
  expect(descriptor.converter.WGS84.from(point, output)).toBe(output);
  expect(Array.from(output)).toEqual(projected);
  expect(descriptor.converter.WGS84.to(output, output)).toBe(output);
  expect(output[0]).toBeCloseTo(12, 6);
});

test('CRS metadata describes resolved units, axes and earth model', async () => {
  const geographic = await projectionEngine.getCRS('WGS84');
  expect(geographic.coordinateFrame).toBe('geographic');
  expect([geographic.xUnit, geographic.yUnit, geographic.zUnit]).toEqual([
    {name: 'degrees', degreesPerUnit: 1},
    {name: 'degrees', degreesPerUnit: 1},
    {name: 'meters', metersPerUnit: 1}
  ]);
  expect(geographic.xUnit).not.toHaveProperty('metersPerUnit');
  expect(geographic.xUnit).not.toHaveProperty('radiansPerUnit');
  expect(geographic.ellipsoid.semiMajorAxis).toBe(6378137);
  const definition = '+proj=merc +R=6371008.8 +units=ft +vunits=us-ft +axis=neu';
  const defaultAxis = await projectionEngine.getCRS(definition);
  const declaredAxis = await projectionEngine.getCRS(definition, {enforceAxis: true});
  expect(defaultAxis.axis).toBe('enu');
  expect(declaredAxis.axis).toBe('neu');
  expect([declaredAxis.xUnit, declaredAxis.yUnit, declaredAxis.zUnit]).toEqual([
    {name: 'feet', metersPerUnit: 0.3048},
    {name: 'feet', metersPerUnit: 0.3048},
    {name: 'us-survey-feet', metersPerUnit: 1200 / 3937}
  ]);
  expect(declaredAxis).not.toHaveProperty('horizontalUnit');
  expect(declaredAxis).not.toHaveProperty('verticalUnit');
  expect(declaredAxis.ellipsoid).toEqual({semiMajorAxis: 6371008.8, semiMinorAxis: 6371008.8});
  const normal = defaultAxis.converter.WGS84.from([12, 40, 123]);
  expect(declaredAxis.converter.WGS84.from([12, 40, 123])).toEqual([
    normal[1],
    normal[0],
    normal[2]
  ]);
});

test('rotated pole descriptors use the units of the wrapped projection', async () => {
  const pole = '+proj=ob_tran +o_lat_p=39.25 +o_lon_p=0 +lon_0=18';
  const rotated = await projectionEngine.getCRS(`${pole} +o_proj=longlat`);
  const origin = rotated.converter.WGS84.from([18, 50.75]);
  expect(origin[0]).toBeCloseTo(0, 8);
  expect(origin[1]).toBeCloseTo(0, 8);
  expect(rotated.coordinateFrame).toBe('geographic');
  expect(rotated.xUnit).toEqual({name: 'degrees', degreesPerUnit: 1});
  expect(rotated.yUnit).toEqual(rotated.xUnit);
  expect(rotated.zUnit).toEqual({name: 'meters', metersPerUnit: 1});
  expect(rotated.renderingBounds[1][0]).toBeCloseTo(180, 8);
  expect(rotated.renderingBounds[1][1]).toBeCloseTo(90, 8);
  expect(rotated.getRenderingScale(origin)?.[2]).toBeCloseTo(1, 6);

  const reordered = await lazyProjectionEngine.getCRS(`${pole} +o_proj=latlon +axis=uen`, {
    enforceAxis: true
  });
  expect(reordered.coordinateFrame).toBe('geographic');
  expect(reordered.xUnit).toEqual(rotated.zUnit);
  expect(reordered.yUnit).toEqual(rotated.xUnit);
  expect(reordered.zUnit).toEqual(rotated.yUnit);

  const projected = await projectionEngine.getCRS(`${pole} +o_proj=eqc`);
  expect(projected.coordinateFrame).toBe('projected');
  expect(projected.xUnit).toEqual({name: 'meters', metersPerUnit: 1});
});

test('an explicitly registered oblique child determines the units without +o_proj', async () => {
  const pole = '+proj=ob_tran +o_lat_p=39.25 +o_lon_p=0 +lon_0=18';
  const angular = createProjectionEngine({projections: [obliqueTransformation('longlat')]});
  const linear = createProjectionEngine({projections: [obliqueTransformation(mercator)]});
  const rotated = await angular.getCRS(pole);
  expect(rotated.coordinateFrame).toBe('geographic');
  expect(rotated.xUnit).toEqual({name: 'degrees', degreesPerUnit: 1});
  expect(rotated.getRenderingScale([0, 0])?.[2]).toBeCloseTo(1, 6);
  const projected = await linear.getCRS(pole);
  expect(projected.coordinateFrame).toBe('projected');
  expect(projected.xUnit).toEqual({name: 'meters', metersPerUnit: 1});
});

test('retrieval loads only the required algorithm and shares concurrent imports', async () => {
  let imports = 0;
  const needed = createProjectionDescriptor({name: 'merc'}, async () => {
    imports++;
    return mercator;
  });
  const unused = createProjectionDescriptor({name: 'unused'}, async () => {
    throw new Error('Unused algorithm was imported');
  });
  const engine = createProjectionEngine({projections: [needed, unused]});
  expect(imports).toBe(0);
  await engine.getCRS('WGS84');
  expect(imports).toBe(0);
  const [a, b] = await Promise.all([engine.getCRS('EPSG:3857'), engine.getCRS('EPSG:3857')]);
  expect(imports).toBe(1);
  expect(a.converter.WGS84.from([12, 40])).toEqual(b.converter.WGS84.from([12, 40]));
  const lazy = await lazyProjectionEngine.getCRS('+proj=eqearth');
  expect(lazy.converter.WGS84.from([12, 40])).not.toBeInstanceOf(Promise);
});

test('retrieval snapshots source metadata before asynchronous loading', async () => {
  const engine = createProjectionEngine({
    projections: [createProjectionDescriptor({name: 'merc'}, async () => mercator)]
  });
  const input = {
    ...createSpatialReference({
      crs: {
        state: 'explicit',
        definition: 'EPSG:3857',
        representation: 'identifier',
        provenance: 'metadata'
      }
    })
  };
  const pending = engine.getCRS(input);
  input.crs = {
    state: 'explicit',
    definition: 'WGS84',
    representation: 'identifier',
    provenance: 'metadata'
  };
  const descriptor = await pending;
  expect(descriptor.coordinateFrame).toBe('projected');
  expect(descriptor.converter.WGS84.from([12, 40])[0]).toBeGreaterThan(1000000);
});

test('retrieval rejects unsupported definitions and unavailable algorithms', async () => {
  await expect(projectionEngine.getCRS('EPSG:999999')).rejects.toThrow();
  await expect(createProjectionEngine().getCRS('EPSG:3857')).rejects.toThrow();
  const engine = createProjectionEngine({
    projections: [
      createProjectionDescriptor({name: 'merc'}, async () => {
        throw new Error('Import failed');
      })
    ]
  });
  await expect(engine.getCRS('EPSG:3857')).rejects.toThrow('Import failed');
});

test('component unit labels follow altitude axis order and geocentric coordinates', async () => {
  const reordered = await projectionEngine.getCRS('+proj=longlat +axis=une +vunits=ft', {
    enforceAxis: true
  });
  expect([reordered.xUnit, reordered.yUnit, reordered.zUnit]).toEqual([
    {name: 'feet', metersPerUnit: 0.3048},
    {name: 'degrees', degreesPerUnit: 1},
    {name: 'degrees', degreesPerUnit: 1}
  ]);
  const ecef = await projectionEngine.getCRS('+proj=geocent +ellps=WGS84 +units=km +vunits=ft');
  expect([ecef.xUnit, ecef.yUnit, ecef.zUnit]).toEqual([
    {name: 'kilometers', metersPerUnit: 1000},
    {name: 'kilometers', metersPerUnit: 1000},
    {name: 'kilometers', metersPerUnit: 1000}
  ]);
  const custom = await projectionEngine.getCRS('+proj=merc +to_meter=2.5');
  expect(custom.xUnit).toEqual({name: 'custom', metersPerUnit: 2.5});
  expect(custom.yUnit).toEqual({name: 'custom', metersPerUnit: 2.5});
  expect(custom.zUnit).toEqual({name: 'meters', metersPerUnit: 1});
});

test('conversion methods accept typed inputs and preserve supplied output types', async () => {
  const descriptor = await projectionEngine.getCRS('EPSG:3857');
  const input = new Float64Array([12, 40, 123]);
  const projected = descriptor.converter.WGS84.from(input);
  expect(Array.isArray(projected)).toBe(true);
  const output: Float32Array = descriptor.converter.WGS84.from(input, new Float32Array(3));
  expect(output).toBeInstanceOf(Float32Array);
  const restored: number[] = descriptor.converter.WGS84.to(projected, [0, 0, 0]);
  expect(restored[0]).toBeCloseTo(12, 6);
  expect(descriptor).not.toHaveProperty('fromWGS84To');
  expect(descriptor).not.toHaveProperty('toWGS84To');
  const ecef = await projectionEngine.getCRS('EPSG:4978');
  expect(ecef.converter.WGS84.from([0, 0])).toHaveLength(3);
});

test('Web Mercator normalization is explicit and provides a finite map rectangle', async () => {
  const crs = await projectionEngine.getCRS('EPSG:3857');
  const maxLatitude = (Math.atan(Math.sinh(Math.PI)) * 180) / Math.PI;
  const normalized = crs.converter.WGS84.normalize([540, 95, 123, 8]);
  expect(normalized[0]).toBe(-180);
  expect(normalized[1]).toBeCloseTo(maxLatitude, 12);
  expect(normalized.slice(2)).toEqual([123, 8]);
  const output = new Float64Array([540, -95, 123]);
  expect(crs.converter.WGS84.normalize(output, output)).toBe(output);
  expect(output[0]).toBe(-180);
  expect(output[1]).toBeCloseTo(-maxLatitude, 12);
  expect(output[2]).toBe(123);
  expect(() => crs.converter.WGS84.from([0, 90])).toThrow();
  const extent = Math.PI * 6378137;
  for (let axis = 0; axis < 2; axis++) {
    expect(crs.renderingBounds[0][axis]).toBeCloseTo(-extent, 6);
    expect(crs.renderingBounds[1][axis]).toBeCloseTo(extent, 6);
  }
  const projected = crs.converter.WGS84.from(crs.converter.WGS84.normalize([0, 90]));
  expect(projected[1]).toBeCloseTo(crs.renderingBounds[1][1], 6);
  const generic = await projectionEngine.getCRS('+proj=merc +ellps=WGS84');
  expect(generic.converter.WGS84.normalize([0, 89])[1]).toBeCloseTo(85.0511287798066);
  expect(generic.converter.WGS84.from([0, 89])[1]).toBeGreaterThan(generic.renderingBounds[1][1]);
  expect(Number.isFinite(generic.renderingBounds[1][1])).toBe(true);
});

test('normalization follows CRS longitude parameters and preserves storage on failure', async () => {
  const crs = await projectionEngine.getCRS('+proj=merc +lon_0=100');
  const mercatorNormalized = crs.converter.WGS84.normalize([-170, 95]);
  expect(mercatorNormalized[0]).toBe(190);
  expect(mercatorNormalized[1]).toBeCloseTo((Math.atan(Math.sinh(Math.PI)) * 180) / Math.PI, 12);
  const geographic = await projectionEngine.getCRS('+proj=longlat +lon_wrap=180');
  const normalized = geographic.converter.WGS84.normalize([-10, 0]);
  expect(normalized[0]).toBeCloseTo(350, 12);
  expect(normalized[1]).toBe(0);
  expect(geographic.renderingBounds).toEqual([
    [0, -90, 0],
    [360, 90, 0]
  ]);
  const output = [1, 2, 3];
  expect(() => crs.converter.WGS84.normalize([NaN, 0, 0], output)).toThrow();
  expect(output).toEqual([1, 2, 3]);
});

test('global bounds account for earth models, linear units, false offsets and axis signs', async () => {
  const sphere = await projectionEngine.getCRS('+proj=geocent +R=6371008.8 +units=km');
  expect(sphere.renderingBounds).toEqual([
    [-6371.0088, -6371.0088, -6371.0088],
    [6371.0088, 6371.0088, 6371.0088]
  ]);
  const eqc = await projectionEngine.getCRS(
    '+proj=eqc +R=1000 +lat_ts=60 +x_0=10 +y_0=20 +units=km +axis=wsu',
    {enforceAxis: true}
  );
  expect(eqc.renderingBounds[0][0]).toBeCloseTo(-(10 + 500 * Math.PI) / 1000, 10);
  expect(eqc.renderingBounds[1][1]).toBeCloseTo(-(20 - 500 * Math.PI) / 1000, 10);
  const equalEarth = await projectionEngine.getCRS('+proj=eqearth +ellps=WGS84');
  // Independently evaluate a geographic grid through the projection. The envelope
  // must include boundary and interior points, including both seam spellings.
  for (let latitude = -90; latitude <= 90; latitude += 15) {
    for (let longitude = -180; longitude <= 180; longitude += 30) {
      const point = equalEarth.converter.WGS84.from([longitude, latitude]);
      for (let axis = 0; axis < 2; axis++) {
        expect(point[axis]).toBeGreaterThanOrEqual(equalEarth.renderingBounds[0][axis] - 1e-6);
        expect(point[axis]).toBeLessThanOrEqual(equalEarth.renderingBounds[1][axis] + 1e-6);
      }
    }
  }
  const polar = await projectionEngine.getCRS('+proj=stere +lat_0=90');
  expect(polar.renderingBounds.flat().every(Number.isFinite)).toBe(true);
});

test('rendering scales use WGS84 ground units and separate vertical sizing', async () => {
  const mercator = await projectionEngine.getCRS('EPSG:3857');
  if (typeof mercator.renderingScale !== 'function') throw new Error('Missing scale callback');
  const scale = mercator.renderingScale(mercator.converter.WGS84.from([0, 60, 0]));
  expect(mercator.getRenderingScale(mercator.converter.WGS84.from([0, 60, 0]))).toEqual(scale);
  expect(mercator.getRenderingScale([NaN, 0])).toBeNull();
  const [parallel, meridional] = wgs84Radii(60);
  expect(scale[0]).toBeCloseTo(parallel / 6378137, 7);
  expect(scale[1]).toBeCloseTo((meridional * 0.5) / 6378137, 7);
  expect(scale[2]).toBeCloseTo(Math.sqrt(scale[0] * scale[1]), 7);
  expect(mercator.converter.WGS84.from([0, 60, 100])[2]).toBe(100);
  expect(mercator.zUnit.metersPerUnit).toBe(1);
  expect(mercator.renderingScale([NaN, 0])).toBeNull();
  expect(mercator.renderingScale(mercator.converter.WGS84.from([180, 0]))).toBeNull();
  const sphere = await projectionEngine.getCRS('+proj=geocent +R=6371008.8 +units=km');
  expect(sphere.renderingScale).toEqual([1000, 1000, 1000]);
  expect(sphere.getRenderingScale([0, 0, 0])).toEqual([1000, 1000, 1000]);
  const ellipsoid = await projectionEngine.getCRS('EPSG:4978');
  expect(ellipsoid.renderingScale).toEqual([1, 1, 1]);
  const equalEarth = await projectionEngine.getCRS('+proj=eqearth +ellps=WGS84');
  if (typeof equalEarth.renderingScale !== 'function') throw new Error('Missing scale callback');
  const areaScale = equalEarth.renderingScale(equalEarth.converter.WGS84.from([0, 45, 0]));
  expect(areaScale[0] * areaScale[1]).toBeCloseTo(1, 6);
});

test('scale derivatives follow the CRS central meridian and remain continuous on globe', async () => {
  const shifted = await projectionEngine.getCRS('+proj=merc +R=6378137 +lon_0=180');
  if (typeof shifted.renderingScale !== 'function') throw new Error('Missing scale callback');
  expect(shifted.renderingScale(shifted.converter.WGS84.from([180, 0]))).not.toBeNull();
  expect(shifted.renderingScale(shifted.converter.WGS84.from([0, 0]))).toBeNull();
  const globe = await projectionEngine.getCRS('+proj=geocent +R=6371008.8');
  expect(globe.renderingScale).toEqual([1, 1, 1]);
});

test('additional converters use direct source/target pairs and leave target behavior unchanged', async () => {
  const source = '+proj=eqc +R=6378137 +units=ft';
  const target = '+proj=eqearth +R=6378137';
  const baseline = await projectionEngine.getCRS(target);
  const descriptor = await projectionEngine.getCRS(target, {converters: ['EPSG:3857', source]});
  expect(descriptor.renderingBounds).toEqual(baseline.renderingBounds);
  expect(Object.keys(descriptor.converter)).toEqual(['WGS84', 'EPSG:3857', source]);
  const sourcePosition = projectionEngine
    .createProjection({from: 'WGS84', to: source})
    .project([12, 40, 123]);
  const direct = projectionEngine.createProjection({from: source, to: target});
  const converter = descriptor.converter[source];
  expect(converter.from(sourcePosition)).toEqual(direct.project(sourcePosition));
  const output = new Float64Array(3);
  expect(converter.from(sourcePosition, output)).toBe(output);
  expect(converter.to(output, output)).toBe(output);
  expect(output[0]).toBeCloseTo(sourcePosition[0], 6);
  expect(output[1]).toBeCloseTo(sourcePosition[1], 6);
  expect(descriptor).not.toHaveProperty('fromWGS84');
  expect(descriptor).not.toHaveProperty('toWGS84');
  expect(descriptor).not.toHaveProperty('normalizeWGS84');
  const before = baseline.renderingScale;
  const after = descriptor.renderingScale;
  if (typeof before !== 'function' || typeof after !== 'function')
    throw new Error('Missing scale callback');
  const point = baseline.converter.WGS84.from([0, 45, 0]);
  expect(after(point)).toEqual(before(point));
});

test('generic normalization returns source coordinates using the target working convention', async () => {
  const descriptor = await projectionEngine.getCRS('EPSG:3857', {converters: ['EPSG:3857']});
  const converter = descriptor.converter['EPSG:3857'];
  const extent = Math.PI * 6378137;
  const source = new Float64Array([0, extent * 2, 123]);
  const output = new Float64Array(3);
  expect(converter.normalize(source, output)).toBe(output);
  expect(output[1]).toBeCloseTo(extent, 6);
  expect(output[2]).toBe(123);
  expect(source[1]).toBe(extent * 2);
  expect(converter.normalize(source, source)).toBe(source);
  expect(source[1]).toBeCloseTo(extent, 6);
});

test('converter requests are captured, deduplicated and load only requested algorithms', async () => {
  const {equalEarth} = await import('@math.gl/geospatial/projection-projections-eqearth');
  let mercImports = 0,
    equalEarthImports = 0;
  const engine = createProjectionEngine({
    projections: [
      createProjectionDescriptor({name: 'merc'}, async () => {
        mercImports++;
        return mercator;
      }),
      createProjectionDescriptor({name: 'eqearth'}, async () => {
        equalEarthImports++;
        return equalEarth;
      }),
      createProjectionDescriptor({name: 'unused'}, async () => {
        throw new Error('Unused import');
      })
    ]
  });
  const sources = ['EPSG:3857', 'EPSG:3857', 'WGS84'];
  const pending = engine.getCRS('+proj=eqearth', {converters: sources});
  sources.push('EPSG:999999');
  const descriptor = await pending;
  expect(Object.keys(descriptor.converter)).toEqual(['WGS84', 'EPSG:3857']);
  expect(mercImports).toBe(1);
  expect(equalEarthImports).toBe(1);
  await expect(engine.getCRS('+proj=eqearth', {converters: ['EPSG:999999']})).rejects.toThrow();
});

test('axis scales include horizontal/altitude units and effective axis order', async () => {
  const crs = await projectionEngine.getCRS(
    '+proj=merc +R=6371008.8 +units=ft +vunits=us-ft +axis=une',
    {enforceAxis: true}
  );
  if (typeof crs.renderingScale !== 'function') throw new Error('Missing scale callback');
  const scale = crs.renderingScale(crs.converter.WGS84.from([0, 60, 0]));
  const [parallel, meridional] = wgs84Radii(60);
  const east = parallel / 6371008.8,
    north = (meridional * 0.5) / 6371008.8;
  expect(scale[0]).toBeCloseTo((1200 / 3937) * Math.sqrt(east * north), 7);
  expect(scale[1]).toBeCloseTo(0.3048 * north, 7);
  expect(scale[2]).toBeCloseTo(0.3048 * east, 7);
});

test('descriptor bounds and normalization follow projection-owned profiles through aliases', async () => {
  const canonical = await projectionEngine.getCRS('+proj=eqearth +lon_0=30 +x_0=100');
  const alias = await projectionEngine.getCRS('+proj=Equal_Earth +lon_0=30 +x_0=100');
  expect(alias.renderingBounds).toEqual(canonical.renderingBounds);
  expect(alias.converter.WGS84.normalize([-170, 95])).toEqual([190, 90]);
  const utm = await projectionEngine.getCRS('EPSG:32632');
  expect(utm.converter.WGS84.normalize([-179, 0])).toEqual([39, 0]);
  const geocentric = await projectionEngine.getCRS('+proj=geocent +ellps=WGS84 +axis=une', {
    enforceAxis: true
  });
  expect(geocentric.renderingBounds[1][0]).toBeCloseTo(6356752.314245179, 6);
  expect(geocentric.renderingBounds[1][1]).toBe(6378137);
});

test('Jacobian scalar retains shear and respects independent vertical units', async () => {
  const engine = createProjectionEngine({
    projections: [
      {
        name: 'shear',
        parameters: [],
        create: ({semiMajorAxis: radius}) => ({
          getRenderingProfile: () => ({
            bounds: [
              [-2 * Math.PI * radius, (-Math.PI * radius) / 2, 0],
              [2 * Math.PI * radius, (Math.PI * radius) / 2, 0]
            ]
          }),
          forward: (longitude, latitude) => [
            radius * (longitude + 2 * latitude),
            radius * latitude
          ],
          inverse: (x, y) => [(x - 2 * y) / radius, y / radius]
        })
      }
    ]
  });
  const crs = await engine.getCRS('+proj=shear +R=6378137 +units=ft +vunits=us-ft');
  const scale = crs.getRenderingScale([0, 0, 0])!;
  expect(scale[0]).toBeCloseTo(0.3048, 7);
  const north = wgs84Radii(0)[1] / 6378137;
  expect(scale[1]).toBeCloseTo(0.3048 * Math.hypot(2, north), 7);
  expect(scale[2]).toBeCloseTo((1200 / 3937) * Math.sqrt(north), 7);
  expect(scale[2]).not.toBeCloseTo(Math.sqrt(scale[0] * scale[1]), 3);
});

test('invalid computed distance scales raise an actionable contract error', async () => {
  const engine = createProjectionEngine({
    projections: [
      {
        name: 'degenerate',
        parameters: [],
        create: () => ({
          getRenderingProfile: () => ({
            bounds: [
              [0, 0, 0],
              [0, 0, 0]
            ]
          }),
          forward: () => [0, 0],
          inverse: () => [0, 0]
        })
      }
    ]
  });
  const crs = await engine.getCRS('+proj=degenerate +R=6378137 +units=m');
  expect(() => crs.getRenderingScale([0, 0, 0])).toThrow('Invalid CRS rendering scale');
});

test.each([projectionEngine, lazyProjectionEngine])(
  'stereographic rendering normalization clamps at 150 degrees without restricting conversions',
  async engine => {
    const radius = 6371008.8;
    const crs = await engine.getCRS(
      `+proj=stere +lat_0=90 +R=${radius} +k=2 +x_0=123 +y_0=-456 +units=ft`
    );
    const converter = crs.converter.WGS84;
    const extent = (4 * radius * Math.tan((75 * Math.PI) / 180)) / 0.3048;
    for (let axis = 0; axis < 2; axis++) {
      const offset = [123, -456][axis] / 0.3048;
      expect(crs.renderingBounds[0][axis]).toBeCloseTo(offset - extent, 3);
      expect(crs.renderingBounds[1][axis]).toBeCloseTo(offset + extent, 3);
    }
    for (const longitude of [-180, -90, 0, 90, 180]) {
      const input = new Float64Array([longitude, -90, 321, 8]);
      const normalized = converter.normalize(input);
      expect(normalized[0]).toBeCloseTo(longitude, 10);
      expect(normalized[1]).toBeCloseTo(-60, 10);
      expect(normalized.slice(2)).toEqual([321, 8]);
      expect(input[1]).toBe(-90);
      expect(converter.normalize(input, input)).toBe(input);
      expect(Array.from(input)).toEqual(normalized);
      expect(converter.from(input).every(Number.isFinite)).toBe(true);
    }
    const outside = converter.from([0, -75, 321]);
    expect(outside[1]).toBeLessThan(crs.renderingBounds[0][1]);
    const restored = converter.to(outside);
    expect(restored[1]).toBeCloseTo(-75, 10);
    expect(restored[2]).toBe(321);
    expect(() => converter.from([0, -90])).toThrow('antipode');
  }
);

test.each([-90, 0, 37, 90])(
  'stereographic rendering extent follows latitude origin %s',
  async latitude => {
    const longitude = 42;
    for (const ellipsoid of ['+R=6371008.8', '+ellps=WGS84']) {
      const crs = await projectionEngine.getCRS(
        `+proj=stere +lat_0=${latitude} +lon_0=${longitude} ${ellipsoid}`
      );
      const converter = crs.converter.WGS84;
      const radians = Math.PI / 180;
      for (let lng = -180; lng <= 180; lng += 10) {
        for (let lat = -90; lat <= 90; lat += 10) {
          const normalized = converter.normalize([lng, lat, 7]);
          const dot =
            Math.sin(latitude * radians) * Math.sin(normalized[1] * radians) +
            Math.cos(latitude * radians) *
              Math.cos(normalized[1] * radians) *
              Math.cos((normalized[0] - longitude) * radians);
          expect(dot).toBeGreaterThanOrEqual(Math.cos(150 * radians) - 1e-12);
          const again = converter.normalize(normalized);
          expect(again[0]).toBeCloseTo(normalized[0], 9);
          expect(again[1]).toBeCloseTo(normalized[1], 9);
          expect(normalized[2]).toBe(7);
          const projected = converter.from(normalized);
          for (let axis = 0; axis < 2; axis++) {
            expect(projected[axis]).toBeGreaterThanOrEqual(crs.renderingBounds[0][axis] - 1e-6);
            expect(projected[axis]).toBeLessThanOrEqual(crs.renderingBounds[1][axis] + 1e-6);
          }
        }
      }
      expect(converter.normalize([longitude, latitude])).toEqual([longitude, latitude]);
      const antipode = converter.normalize([longitude + 180, -latitude]);
      expect(converter.from(antipode).every(Number.isFinite)).toBe(true);
    }
  }
);

test('descriptors expose CRS-owned identity independently of requested converters', async () => {
  const definition = '+proj=merc +axis=neu +units=m';
  const crs = await projectionEngine.getCRS(definition);
  const additional = await projectionEngine.getCRS(definition, {converters: ['EPSG:3857']});
  const lazy = await lazyProjectionEngine.getCRS(definition);
  const enforced = await projectionEngine.getCRS(definition, {enforceAxis: true});
  expect(crs.signature).toBe(definition);
  expect(enforced.signature).toBe(getCRSSignature(enforced));
  expect(additional.signature).toBe(crs.signature);
  expect(lazy.signature).toBe(crs.signature);
  expect(enforced.signature).not.toBe(crs.signature);
});

test.each(['EPSG:3857', '+proj=merc +units=m', ' +proj=merc  +units=m '])(
  'default CRS signatures preserve the exact string %s',
  async definition => {
    for (const engine of [projectionEngine, lazyProjectionEngine]) {
      const crs = await engine.getCRS(definition);
      expect(crs.signature).toBe(definition);
      expect(
        (await engine.getCRS(definition, {enforceAxis: false, mode: 'strict'})).signature
      ).toBe(definition);
    }
  }
);

test('CRS signatures respect effective engine defaults and per-request overrides', async () => {
  const definition = '+proj=merc +axis=neu +units=m';
  for (const engine of [
    new FullProjectionEngine({enforceAxis: true}),
    new LazyProjectionEngine({enforceAxis: true})
  ]) {
    const enforced = await engine.getCRS(definition);
    expect(enforced.axis).toBe('neu');
    expect(enforced.signature).toBe(getCRSSignature(enforced));
    const defaultAxis = await engine.getCRS(definition, {enforceAxis: false});
    expect(defaultAxis.axis).toBe('enu');
    expect(defaultAxis.signature).toBe(definition);
  }
});

test('custom engine registrations and structured inputs retain resolved signatures', async () => {
  const engine = new FullProjectionEngine({
    aliases: {'EPSG:3857': '+proj=eqc +R=6371008.8 +units=m'}
  });
  const aliased = await engine.getCRS('EPSG:3857');
  expect(aliased.signature).toBe(getCRSSignature(aliased));
  expect(aliased.signature).not.toBe('EPSG:3857');
  const registered = await createProjectionEngine({projections: [mercator]}).getCRS('+proj=merc');
  expect(registered.signature).toBe(getCRSSignature(registered));
  const structured = await projectionEngine.getCRS(
    createSpatialReference({
      crs: {
        state: 'explicit',
        definition: 'EPSG:3857',
        representation: 'identifier',
        provenance: 'metadata'
      }
    })
  );
  expect(structured.signature).toBe(getCRSSignature(structured));
});

test('ellipsoidal Mercator rendering scales agree with projection analysis without datum stages', async () => {
  const a = 6378137,
    f = 1 / 298.257223563;
  const analysis = new ProjectionAnalysis({
    projection: mercator,
    context: {semiMajorAxis: a, eccentricitySquared: f * (2 - f), parameters: {}},
    domain: {west: -3, east: 3, south: -1.4, north: 1.4}
  });
  const descriptor = await projectionEngine.getCRS('+proj=merc +ellps=WGS84');
  for (const latitude of [0, 30, 60]) {
    const factors = createProjectionFactors();
    expect(analysis.factors(0, (latitude * Math.PI) / 180, factors)).toBe(true);
    const scale = descriptor.getRenderingScale(descriptor.converter.WGS84.from([0, latitude]))!;
    expect(scale[0]).toBeCloseTo(1 / factors.parallelScale, 7);
    expect(scale[1]).toBeCloseTo(1 / factors.meridionalScale, 7);
    expect(scale[2]).toBeCloseTo(1 / Math.sqrt(factors.arealScale), 7);
  }
});

test('rendering scales reject unresolved derivatives and recover for later samples', async () => {
  const engine = createProjectionEngine({
    projections: [
      {
        name: 'cusp',
        parameters: [],
        create: ({semiMajorAxis: a}) => ({
          getRenderingProfile: () => ({
            bounds: [
              [-a * Math.PI, (-a * Math.PI) / 2, 0],
              [a * Math.PI, (a * Math.PI) / 2, 0]
            ]
          }),
          forward: (x, y) => [a * x, a * y],
          inverse: (x, y) => [(x + Math.sign(x) * 0.1) / a, y / a]
        })
      }
    ]
  });
  const descriptor = await engine.getCRS('+proj=cusp +ellps=WGS84');
  expect(descriptor.getRenderingScale([0, 0])).toBeNull();
  expect(descriptor.getRenderingScale([100, 0])).not.toBeNull();
});

test('datum-shifted scales use WGS84 curvature rather than the target ellipsoid', async () => {
  const descriptor = await projectionEngine.getCRS(
    '+proj=longlat +ellps=clrk66 +towgs84=100,-200,300'
  );
  const anchor = [10, 50, 0];
  const geographic = descriptor.converter.WGS84.to(anchor);
  const radii = wgs84Radii(geographic[1]);
  const step = 0.0001;
  const scale = descriptor.getRenderingScale(anchor)!;
  for (let axis = 0; axis < 2; axis++) {
    const low = anchor.slice(),
      high = anchor.slice();
    low[axis] -= step;
    high[axis] += step;
    const before = descriptor.converter.WGS84.to(low),
      after = descriptor.converter.WGS84.to(high);
    const expected =
      Math.hypot(
        (((after[0] - before[0]) * Math.PI) / 180) * radii[0],
        (((after[1] - before[1]) * Math.PI) / 180) * radii[1],
        after[2] - before[2]
      ) /
      (2 * step);
    expect(scale[axis] / expected).toBeCloseTo(1, 6);
  }
});

test('scales on other bodies use the CRS ellipsoid or sphere rather than WGS84', async () => {
  // Without a datum stage the converter's degrees are on the CRS's own body.
  const moon = await projectionEngine.getCRS('+proj=eqc +R=1737400 +units=m');
  const equator = moon.getRenderingScale(moon.converter.WGS84.from([15, 0, 0]))!;
  for (const value of equator) expect(value).toBeCloseTo(1, 6);
  const north = moon.getRenderingScale(moon.converter.WGS84.from([15, 45, 0]))!;
  expect(north[0]).toBeCloseTo(Math.SQRT1_2, 6);
  expect(north[1]).toBeCloseTo(1, 6);
  expect(north[2]).toBeCloseTo(Math.SQRT1_2 ** 0.5, 6);
  const mars = await projectionEngine.getCRS('+proj=eqc +R=3396190 +units=m');
  for (const value of mars.getRenderingScale(mars.converter.WGS84.from([15, 0, 0]))!)
    expect(value).toBeCloseTo(1, 6);
  // An oblate body uses its own eccentricity: meridional radius b²/a at the equator.
  const oblate = await projectionEngine.getCRS('+proj=eqc +a=3396190 +b=3376200 +units=m');
  const scale = oblate.getRenderingScale(oblate.converter.WGS84.from([15, 0, 0]))!;
  expect(scale[0]).toBeCloseTo(1, 6);
  expect(scale[1]).toBeCloseTo((3376200 / 3396190) ** 2, 6);
});

test('Earth scales keep WGS84 ground units with or without a datum shift', async () => {
  // Values measured before non-Earth bodies used their own surface.
  const cases: [string, number[]][] = [
    ['+proj=eqc +ellps=clrk66', [0.7082854637513476, 0.9983028794571533, 0.8408825232698177]],
    [
      '+proj=merc +R=6378137 +lon_0=180',
      [0.7082931707894847, 0.7059144176212712, 0.7071027939154128]
    ],
    ['WGS84', [78846.83507352923, 111131.77732364474, 1]],
    ['EPSG:3857', [0.708293170590288, 0.7059144176212712, 0.7071027938159817]],
    ['EPSG:32632', [0.9976546430190658, 0.9976546406231894, 0.9976546418211275]],
    [
      '+proj=utm +zone=33 +ellps=intl +towgs84=-87,-98,-121 +units=m',
      [1.0003935102502999, 1.0003934856120802, 1.0003934978381739]
    ]
  ];
  // PROJ's Earth test: semi-major axis within 0.7% of 6375 km.
  for (const [radius, expected] of [
    [6331100, 6378137 / 6331100],
    [6329000, 1]
  ]) {
    const crs = await projectionEngine.getCRS(`+proj=eqc +R=${radius} +units=m`);
    expect(crs.getRenderingScale(crs.converter.WGS84.from([15, 0, 0]))![0]).toBeCloseTo(
      expected,
      9
    );
  }
  for (const [definition, expected] of cases) {
    const crs = await projectionEngine.getCRS(definition);
    const scale = crs.getRenderingScale(crs.converter.WGS84.from([15, 45, 0]))!;
    for (let i = 0; i < 3; i++) expect(scale[i] / expected[i]).toBeCloseTo(1, 7);
  }
});

test('custom angular units retain factors and distinguish descriptor identity', async () => {
  const definition = (conversionFactor: number) => ({
    ...geographicJSON,
    coordinate_system: {
      ...geographicJSON.coordinate_system,
      axis: geographicJSON.coordinate_system.axis.map(axis => ({
        ...axis,
        unit: {
          type: 'AngularUnit' as const,
          name: 'custom angle',
          conversion_factor: conversionFactor
        }
      }))
    }
  });
  const minutes = await projectionEngine.getCRS(definition(Math.PI / 10800));
  const seconds = await projectionEngine.getCRS(definition(Math.PI / 648000));
  expect(minutes.xUnit.degreesPerUnit).toBeCloseTo(1 / 60, 14);
  expect(seconds.xUnit.degreesPerUnit).toBeCloseTo(1 / 3600, 14);
  expect(minutes.signature).not.toBe(seconds.signature);
  expect(minutes.converter.WGS84.from([1, 1])[0]).toBeCloseTo(60, 10);
  expect(seconds.converter.WGS84.from([1, 1])[0]).toBeCloseTo(3600, 10);
});

test('XYZ bounds retain both horizontal extents with vertical-first axes', async () => {
  const baseline = await projectionEngine.getCRS('+proj=merc +R=6371008.8 +units=ft');
  const reordered = await projectionEngine.getCRS(
    '+proj=merc +R=6371008.8 +units=ft +vunits=us-ft +axis=une',
    {enforceAxis: true}
  );
  expect(reordered.renderingBounds).toEqual([
    [0, baseline.renderingBounds[0][1], baseline.renderingBounds[0][0]],
    [0, baseline.renderingBounds[1][1], baseline.renderingBounds[1][0]]
  ]);
  const ecef = await projectionEngine.getCRS('EPSG:4978');
  expect(ecef.renderingBounds[0][2]).toBeCloseTo(-ecef.ellipsoid.semiMinorAxis, 6);
  expect(ecef.renderingBounds[1][2]).toBeCloseTo(ecef.ellipsoid.semiMinorAxis, 6);
});

test('custom descriptor retrieval requires projection-owned bounds', async () => {
  const engine = createProjectionEngine({
    projections: [
      {
        name: 'unbounded',
        parameters: [],
        create: () => ({forward: (x, y) => [x, y], inverse: (x, y) => [x, y]})
      }
    ]
  });
  await expect(engine.getCRS('+proj=unbounded')).rejects.toThrow(
    'Projection must define a rendering profile'
  );
  const conversion = await engine.createProjectionAsync({to: '+proj=unbounded'});
  expect(conversion.project([0, 0])).toEqual([0, 0]);
});

test.each(['EPSG:3857', '+proj=eqc +R=6378137 +units=ft', '+proj=utm +zone=31 +datum=WGS84'])(
  'unchanged normalization preserves exact source coordinates: %s',
  async source => {
    const descriptor = await projectionEngine.getCRS('+proj=eqearth +ellps=WGS84', {
      converters: [source]
    });
    const converter = descriptor.converter[source];
    const input = [623456.8912345, 4567890.1234567, 123, 456];
    const original = [...input];
    const allocated = converter.normalize(input);
    expect(allocated).not.toBe(input);
    expect(allocated).toEqual(original);
    expect(input).toEqual(original);
    const output = new Float64Array(input.length);
    expect(converter.normalize(input, output)).toBe(output);
    expect(Array.from(output)).toEqual(original);
    expect(converter.normalize(input, input)).toBe(input);
    expect(input).toEqual(original);
    expect(converter.normalize(input.slice(0, 2))).toEqual(original.slice(0, 2));
  }
);

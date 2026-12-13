// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors

import {describe, expect, test} from 'vitest';
import {createCRSResolver} from '@math.gl/geospatial/crs';
import {FullProjectionEngine, projectionEngine} from '@math.gl/geospatial/projection';
import {lazyProjectionEngine} from '@math.gl/geospatial/projection-projections-lazy';

const DEGREES = Math.PI / 180;
/** WGS 84 defining parameters (NIMA TR8350.2). */
const WGS84_A = 6378137;
const WGS84_F = 1 / 298.257223563;

/** Spherical Web Mercator from its defining equations, independent of the engine. */
function webMercator([longitude, latitude]: number[]): number[] {
  return [
    WGS84_A * longitude * DEGREES,
    WGS84_A * Math.log(Math.tan(Math.PI / 4 + (latitude * DEGREES) / 2))
  ];
}

/** WGS 84 meridian arc length from the equator, by Simpson integration of the meridian radius. */
function meridianArc(latitude: number): number {
  const e2 = WGS84_F * (2 - WGS84_F);
  const radius = (phi: number) => (WGS84_A * (1 - e2)) / (1 - e2 * Math.sin(phi) ** 2) ** 1.5;
  const steps = 2000;
  const end = latitude * DEGREES;
  const h = end / steps;
  let sum = radius(0) + radius(end);
  for (let i = 1; i < steps; i++) sum += (i % 2 ? 4 : 2) * radius(i * h);
  return (sum * h) / 3;
}

const EPSG_4326_FORMS = [
  'urn:ogc:def:crs:EPSG::4326',
  'urn:ogc:def:crs:EPSG:0:4326',
  'http://www.opengis.net/def/crs/EPSG/0/4326',
  'https://www.opengis.net/def/crs/EPSG/0/4326/'
];
const EPSG_3857_FORMS = [
  'urn:ogc:def:crs:EPSG::3857',
  'http://www.opengis.net/def/crs/EPSG/0/3857'
];
const EPSG_32631_FORMS = [
  'urn:ogc:def:crs:EPSG::32631',
  'http://www.opengis.net/def/crs/EPSG/0/32631'
];
const CRS84_FORMS = [
  'OGC:CRS84',
  'CRS:84',
  'urn:ogc:def:crs:OGC:1.3:CRS84',
  'urn:ogc:def:crs:OGC::CRS84',
  'http://www.opengis.net/def/crs/OGC/1.3/CRS84'
];

const engines = [
  ['projectionEngine', projectionEngine],
  ['lazyProjectionEngine', lazyProjectionEngine]
] as const;

describe.each(engines)('%s: OGC URN and URI identifiers', (_name, engine) => {
  test.each(EPSG_4326_FORMS)('%s is WGS 84 longitude/latitude', async identifier => {
    const crs = await engine.getCRS(identifier);
    expect(crs.coordinateFrame).toBe('geographic');
    expect(crs.ellipsoid).toEqual({
      semiMajorAxis: WGS84_A,
      semiMinorAxis: WGS84_A * (1 - WGS84_F)
    });
    const point = crs.converter.WGS84.from([12.5, 41.9]);
    expect(point[0]).toBeCloseTo(12.5, 12);
    expect(point[1]).toBeCloseTo(41.9, 12);
  });

  test.each(EPSG_3857_FORMS)('%s projects to spherical Web Mercator', async identifier => {
    const crs = await engine.getCRS(identifier);
    expect(crs.coordinateFrame).toBe('projected');
    const input = [12.5, 41.9];
    const [x, y] = crs.converter.WGS84.from(input);
    const [expectedX, expectedY] = webMercator(input);
    expect(x).toBeCloseTo(expectedX, 6);
    expect(y).toBeCloseTo(expectedY, 6);
    const restored = crs.converter.WGS84.to([x, y]);
    expect(restored[0]).toBeCloseTo(input[0], 9);
    expect(restored[1]).toBeCloseTo(input[1], 9);
  });

  test.each(EPSG_32631_FORMS)('%s projects to UTM zone 31N', async identifier => {
    const crs = await engine.getCRS(identifier);
    expect(crs.coordinateFrame).toBe('projected');
    // On the central meridian (3 degrees east), UTM easting is the false easting and northing
    // is the scaled meridian arc: N = k0 * M(latitude), with k0 = 0.9996.
    const [easting, northing] = crs.converter.WGS84.from([3, 45]);
    expect(easting).toBeCloseTo(500000, 6);
    expect(northing).toBeCloseTo(0.9996 * meridianArc(45), 3);
    // Off the central meridian, the URN form gives the same result as the EPSG:CODE form.
    const reference = await engine.getCRS('EPSG:32631');
    expect(crs.converter.WGS84.from([5.25, 48.5])).toEqual(
      reference.converter.WGS84.from([5.25, 48.5])
    );
  });

  test.each(CRS84_FORMS)('%s is WGS 84 longitude/latitude', async identifier => {
    const crs = await engine.getCRS(identifier);
    expect(crs.coordinateFrame).toBe('geographic');
    expect(crs.ellipsoid.semiMajorAxis).toBe(WGS84_A);
    expect(crs.axis).toBe('enu');
    const point = crs.converter.WGS84.from([-77.03, 38.89]);
    expect(point[0]).toBeCloseTo(-77.03, 12);
    expect(point[1]).toBeCloseTo(38.89, 12);
  });

  test('a versioned EPSG URN or URI resolves to the built-in definition of its code', async () => {
    for (const identifier of [
      'urn:ogc:def:crs:EPSG:9.9.1:3857',
      'http://www.opengis.net/def/crs/EPSG/9.9.1/3857'
    ]) {
      const crs = await engine.getCRS(identifier);
      const [x, y] = crs.converter.WGS84.from([12.5, 41.9]);
      const [expectedX, expectedY] = webMercator([12.5, 41.9]);
      expect(x).toBeCloseTo(expectedX, 6);
      expect(y).toBeCloseTo(expectedY, 6);
    }
  });
});

describe('createProjection with OGC URN and URI identifiers', () => {
  test('transforms from a CRS84 URI to a Web Mercator URN', () => {
    const transform = projectionEngine.createProjection({
      from: 'http://www.opengis.net/def/crs/OGC/1.3/CRS84',
      to: 'urn:ogc:def:crs:EPSG::3857'
    });
    const [x, y] = transform.project([-122.4, 37.8]);
    const [expectedX, expectedY] = webMercator([-122.4, 37.8]);
    expect(x).toBeCloseTo(expectedX, 6);
    expect(y).toBeCloseTo(expectedY, 6);
  });

  test('transforms from an EPSG:4326 URN to a UTM URI', () => {
    const transform = projectionEngine.createProjection({
      from: 'urn:ogc:def:crs:EPSG::4326',
      to: 'http://www.opengis.net/def/crs/EPSG/0/32631'
    });
    const [easting, northing] = transform.project([3, 45]);
    expect(easting).toBeCloseTo(500000, 6);
    expect(northing).toBeCloseTo(0.9996 * meridianArc(45), 3);
  });

  test('an application alias keyed by the URN spelling takes precedence', () => {
    const engine = new FullProjectionEngine({
      aliases: {'urn:ogc:def:crs:EPSG::3857': '+proj=eqc +ellps=WGS84'}
    });
    const transform = engine.createProjection({to: 'urn:ogc:def:crs:EPSG::3857'});
    expect(transform.project([1, 0])[0]).toBeCloseTo(WGS84_A * DEGREES, 6);
  });

  test('an application alias keyed by AUTHORITY:CODE matches the URN and URI spellings', () => {
    const engine = new FullProjectionEngine({aliases: {'EPSG:2056': '+proj=eqc +ellps=WGS84'}});
    for (const to of ['urn:ogc:def:crs:EPSG::2056', 'http://www.opengis.net/def/crs/EPSG/0/2056']) {
      expect(engine.createProjection({to}).project([1, 0])[0]).toBeCloseTo(WGS84_A * DEGREES, 6);
    }
  });

  test('an unknown URN still requires resolution', () => {
    expect(() => projectionEngine.createProjection({to: 'urn:ogc:def:crs:EPSG::2056'})).toThrow(
      /Unsupported CRS definition: EPSG:2056; resolve it first/
    );
  });

  test('a resolver receives the normalized AUTHORITY:CODE identifier', async () => {
    const calls: string[] = [];
    const resolver = createCRSResolver({
      providers: [
        {
          id: 'app',
          resolve(id) {
            calls.push(id);
            return id === 'EPSG:2056' ? '+proj=eqc +ellps=WGS84' : null;
          }
        }
      ]
    });
    const engine = new FullProjectionEngine({resolver});
    const crs = await engine.getCRS('http://www.opengis.net/def/crs/EPSG/0/2056');
    expect(calls).toEqual(['EPSG:2056']);
    expect(crs.converter.WGS84.from([1, 0])[0]).toBeCloseTo(WGS84_A * DEGREES, 6);
  });
});

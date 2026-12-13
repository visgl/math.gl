// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors

import {describe, expect, test} from 'vitest';

import {getCRSAuthorityAxisOrder} from '@math.gl/geospatial/crs';
import type {PROJJSONCRS} from '@math.gl/geospatial/crs';

/** EPSG geographic 2D CRSs that use coordinate system EPSG:6422 (latitude, longitude). */
const LATITUDE_FIRST = [
  4148, 4167, 4171, 4230, 4258, 4267, 4269, 4277, 4283, 4314, 4326, 4490, 4612, 4617, 4619, 4674,
  6318, 6668, 7844
];
/** EPSG projected CRSs whose coordinate system has northing first (EPSG:4500, 4530-4532). */
const NORTHING_FIRST = [
  2193, 3006, 3034, 2176, 2177, 2178, 2179, 2180, 3035, 31466, 31467, 31468, 31469
];

describe('getCRSAuthorityAxisOrder: identifiers', () => {
  test.each(LATITUDE_FIRST)('EPSG:%i is latitude first', code => {
    expect(getCRSAuthorityAxisOrder(`EPSG:${code}`)).toBe('yx');
  });

  test.each(NORTHING_FIRST)('EPSG:%i is northing first', code => {
    expect(getCRSAuthorityAxisOrder(`EPSG:${code}`)).toBe('yx');
  });

  test.each([
    ['EPSG:5513', 'yx'],
    ['urn:ogc:def:crs:EPSG:9.9:2065', 'yx'],
    ['https://www.opengis.net/def/crs/EPSG/0/29371', 'xy'],
    ['EPSG:2046', 'xy'],
    ['urn:ogc:def:crs:EPSG::22293', 'xy'],
    ['EPSG:2963', 'yx'],
    ['EPSG:5017', 'yx']
  ])('%s returns projected authority order %s', (identifier, order) => {
    expect(getCRSAuthorityAxisOrder(identifier)).toBe(order);
  });

  test.each([
    'epsg:4326',
    ' EPSG:4326 ',
    'urn:ogc:def:crs:EPSG::4326',
    'urn:ogc:def:crs:EPSG:0:4326',
    'http://www.opengis.net/def/crs/EPSG/0/4326',
    'https://www.opengis.net/def/crs/EPSG/0/4326/',
    // A versioned identifier uses the entry of its code.
    'urn:ogc:def:crs:EPSG:6.3:4326',
    'urn:ogc:def:crs:EPSG:6.18:3:4326',
    'http://www.opengis.net/def/crs/EPSG/9.9.1/4326'
  ])('%s is latitude first', identifier => {
    expect(getCRSAuthorityAxisOrder(identifier)).toBe('yx');
  });

  test.each([
    'OGC:CRS84',
    'CRS:84',
    'urn:ogc:def:crs:OGC:1.3:CRS84',
    'urn:ogc:def:crs:OGC::CRS84',
    'http://www.opengis.net/def/crs/OGC/1.3/CRS84',
    'OGC:CRS84h',
    'CRS:83',
    'CRS:27',
    'EPSG:3857',
    'urn:ogc:def:crs:EPSG::3857',
    'http://www.opengis.net/def/crs/EPSG/9.9/3857',
    'EPSG:32601',
    'EPSG:32631',
    'EPSG:32660',
    'EPSG:32701',
    'EPSG:32760',
    'urn:ogc:def:crs:EPSG::32631'
  ])('%s is x first', identifier => {
    expect(getCRSAuthorityAxisOrder(identifier)).toBe('xy');
  });

  test.each([
    // Not in the table.
    'EPSG:2056',
    'EPSG:4979',
    // EPSG:32661 is UPS North (N,E), not a UTM zone.
    'EPSG:32661',
    'EPSG:32600',
    'ESRI:102100',
    'IAU:30100',
    'EPSG:900913',
    'WGS84',
    'GOOGLE',
    '+proj=longlat +datum=WGS84',
    '+proj=longlat +datum=WGS84 +axis=neu',
    'not a CRS',
    ''
  ])('%s is unknown', identifier => {
    expect(getCRSAuthorityAxisOrder(identifier)).toBeUndefined();
  });
});

const DEGREE = {type: 'AngularUnit', name: 'degree', conversion_factor: Math.PI / 180};
const latitude = {name: 'Geodetic latitude', abbreviation: 'Lat', direction: 'north', unit: DEGREE};
const longitude = {
  name: 'Geodetic longitude',
  abbreviation: 'Lon',
  direction: 'east',
  unit: DEGREE
};
const easting = {name: 'Easting', abbreviation: 'E', direction: 'east', unit: 'metre'};
const northing = {name: 'Northing', abbreviation: 'N', direction: 'north', unit: 'metre'};
const datum = {
  type: 'GeodeticReferenceFrame',
  name: 'World Geodetic System 1984',
  ellipsoid: {name: 'WGS 84', semi_major_axis: 6378137, inverse_flattening: 298.257223563}
};

function geographic(axis: unknown[]): PROJJSONCRS {
  return {
    type: 'GeographicCRS',
    name: 'test',
    datum,
    coordinate_system: {subtype: 'ellipsoidal', axis}
  } as unknown as PROJJSONCRS;
}

function projected(axis: unknown[]): PROJJSONCRS {
  return {
    type: 'ProjectedCRS',
    name: 'test',
    base_crs: {name: 'base', datum},
    conversion: {name: 'test', method: {name: 'Transverse Mercator'}},
    coordinate_system: {subtype: 'Cartesian', axis}
  } as unknown as PROJJSONCRS;
}

/** Wraps a PROJJSON source CRS with a longitude-first target. */
function boundCRS(source: PROJJSONCRS): PROJJSONCRS {
  return {
    type: 'BoundCRS',
    source_crs: source,
    target_crs: geographic([longitude, latitude]),
    transformation: {name: 'test', method: {name: 'test'}, parameters: []}
  } as unknown as PROJJSONCRS;
}

/** Wraps a PROJJSON horizontal component with a vertical CRS. */
function compoundCRS(horizontal: PROJJSONCRS): PROJJSONCRS {
  return {
    type: 'CompoundCRS',
    name: 'test',
    components: [
      horizontal,
      {type: 'VerticalCRS', name: 'height', datum: {type: 'VerticalReferenceFrame', name: 'v'}}
    ]
  } as unknown as PROJJSONCRS;
}

describe('getCRSAuthorityAxisOrder: PROJJSON', () => {
  test('reads the direction of the first two axes', () => {
    expect(getCRSAuthorityAxisOrder(geographic([latitude, longitude]))).toBe('yx');
    expect(getCRSAuthorityAxisOrder(geographic([longitude, latitude]))).toBe('xy');
    expect(getCRSAuthorityAxisOrder(projected([northing, easting]))).toBe('yx');
    expect(getCRSAuthorityAxisOrder(projected([easting, northing]))).toBe('xy');
    expect(
      getCRSAuthorityAxisOrder(
        projected([
          {...easting, direction: 'west'},
          {...northing, direction: 'south'}
        ])
      )
    ).toBe('xy');
    const height = {name: 'Ellipsoidal height', abbreviation: 'h', direction: 'up', unit: 'metre'};
    expect(getCRSAuthorityAxisOrder(geographic([latitude, longitude, height]))).toBe('yx');
  });

  test('does not use the identifier when the definition has axes', () => {
    const lonLat = {...geographic([longitude, latitude]), id: {authority: 'EPSG', code: 4326}};
    expect(getCRSAuthorityAxisOrder(lonLat as PROJJSONCRS)).toBe('xy');
  });

  test('reads the source CRS of a BoundCRS and the first component of a CompoundCRS', () => {
    expect(getCRSAuthorityAxisOrder(boundCRS(geographic([latitude, longitude])))).toBe('yx');
    expect(getCRSAuthorityAxisOrder(compoundCRS(projected([northing, easting])))).toBe('yx');
  });

  test.each([
    ['latitude/longitude', geographic([latitude, longitude]), 'yx'],
    ['easting/northing', projected([easting, northing]), 'xy']
  ])('reads %s axes from a bound first component', (_label, source, order) => {
    expect(getCRSAuthorityAxisOrder(compoundCRS(boundCRS(source)))).toBe(order);
  });

  test('reads the horizontal component of a bound compound CRS', () => {
    expect(getCRSAuthorityAxisOrder(boundCRS(compoundCRS(geographic([latitude, longitude]))))).toBe(
      'yx'
    );
  });

  test('returns undefined for a circular CRS wrapper', () => {
    const cyclic = {type: 'BoundCRS', source_crs: {}};
    cyclic.source_crs = cyclic;
    expect(getCRSAuthorityAxisOrder(cyclic as unknown as PROJJSONCRS)).toBeUndefined();
  });

  test('returns undefined when the axes do not give a horizontal order', () => {
    expect(getCRSAuthorityAxisOrder(geographic([]))).toBeUndefined();
    expect(getCRSAuthorityAxisOrder(geographic([latitude]))).toBeUndefined();
    const {coordinate_system: _cs, ...noCS} = geographic([latitude, longitude]) as Record<
      string,
      unknown
    >;
    expect(getCRSAuthorityAxisOrder(noCS as unknown as PROJJSONCRS)).toBeUndefined();
    // Polar axes: both directions are south along different meridians.
    expect(
      getCRSAuthorityAxisOrder(
        projected([
          {...easting, direction: 'south', meridian: {longitude: 90}},
          {...northing, direction: 'south', meridian: {longitude: 180}}
        ])
      )
    ).toBeUndefined();
    const geocentric = {
      type: 'GeodeticCRS',
      name: 'test',
      datum,
      coordinate_system: {
        subtype: 'Cartesian',
        axis: [
          {name: 'X', abbreviation: 'X', direction: 'geocentricX', unit: 'metre'},
          {name: 'Y', abbreviation: 'Y', direction: 'geocentricY', unit: 'metre'},
          {name: 'Z', abbreviation: 'Z', direction: 'geocentricZ', unit: 'metre'}
        ]
      }
    } as unknown as PROJJSONCRS;
    expect(getCRSAuthorityAxisOrder(geocentric)).toBeUndefined();
  });
});

describe('getCRSAuthorityAxisOrder: WKT', () => {
  test('reads WKT2 AXIS directions', () => {
    const latLon = `GEOGCRS["WGS 84",DATUM["World Geodetic System 1984",
      ELLIPSOID["WGS 84",6378137,298.257223563]],CS[ellipsoidal,2],
      AXIS["geodetic latitude (Lat)",north,ORDER[1]],AXIS["geodetic longitude (Lon)",east,ORDER[2]],
      ANGLEUNIT["degree",0.0174532925199433]]`;
    expect(getCRSAuthorityAxisOrder(latLon)).toBe('yx');
    const lonLat = `GEOGCRS["WGS 84",DATUM["World Geodetic System 1984",
      ELLIPSOID["WGS 84",6378137,298.257223563]],CS[ellipsoidal,2],
      AXIS["geodetic longitude (Lon)",east],AXIS["geodetic latitude (Lat)",north],
      ANGLEUNIT["degree",0.0174532925199433]]`;
    expect(getCRSAuthorityAxisOrder(lonLat)).toBe('xy');
  });

  test('uses ORDER before the written order', () => {
    const reordered = `GEOGCRS["test",DATUM["d",ELLIPSOID["e",6378137,298.257223563]],
      CS[ellipsoidal,2],AXIS["longitude",east,ORDER[2]],AXIS["latitude",north,ORDER[1]],
      ANGLEUNIT["degree",0.0174532925199433]]`;
    expect(getCRSAuthorityAxisOrder(reordered)).toBe('yx');
  });

  test('reads the axes of a WKT2 PROJCRS, not of its base CRS', () => {
    const laea = `PROJCRS["ETRS89-extended / LAEA Europe",
      BASEGEOGCRS["ETRS89",DATUM["European Terrestrial Reference System 1989",
        ELLIPSOID["GRS 1980",6378137,298.257222101]]],
      CONVERSION["Europe Equal Area 2001",METHOD["Lambert Azimuthal Equal Area"],
        PARAMETER["Latitude of natural origin",52],PARAMETER["Longitude of natural origin",10],
        PARAMETER["False easting",4321000],PARAMETER["False northing",3210000]],
      CS[Cartesian,2],AXIS["northing (Y)",north,ORDER[1]],AXIS["easting (X)",east,ORDER[2]],
      LENGTHUNIT["metre",1]]`;
    expect(getCRSAuthorityAxisOrder(laea)).toBe('yx');
  });

  test('reads only the axes of the WKT1 root, not of a nested GEOGCS', () => {
    const latLon = `GEOGCS["WGS 84",DATUM["WGS_1984",SPHEROID["WGS 84",6378137,298.257223563]],
      PRIMEM["Greenwich",0],UNIT["degree",0.0174532925199433],AXIS["Lat",NORTH],AXIS["Long",EAST]]`;
    expect(getCRSAuthorityAxisOrder(latLon)).toBe('yx');
    const utm = `PROJCS["WGS 84 / UTM zone 31N",GEOGCS["WGS 84",DATUM["WGS_1984",
      SPHEROID["WGS 84",6378137,298.257223563]],PRIMEM["Greenwich",0],
      UNIT["degree",0.0174532925199433],AXIS["Lat",NORTH],AXIS["Long",EAST]],
      PROJECTION["Transverse_Mercator"],PARAMETER["central_meridian",3],UNIT["metre",1],
      AXIS["Easting",EAST],AXIS["Northing",NORTH]]`;
    expect(getCRSAuthorityAxisOrder(utm)).toBe('xy');
  });

  test('reads the first component of a compound CRS and the source of a bound CRS', () => {
    const compound = `COMPOUNDCRS["test",GEOGCRS["WGS 84",DATUM["d",ELLIPSOID["e",6378137,298.257223563]],
      CS[ellipsoidal,2],AXIS["latitude",north],AXIS["longitude",east],
      ANGLEUNIT["degree",0.0174532925199433]],
      VERTCRS["height",VDATUM["v"],CS[vertical,1],AXIS["gravity-related height (H)",up],
      LENGTHUNIT["metre",1]]]`;
    expect(getCRSAuthorityAxisOrder(compound)).toBe('yx');
    const bound = `BOUNDCRS[SOURCECRS[GEOGCRS["s",DATUM["d",ELLIPSOID["e",6378137,298.257223563]],
      CS[ellipsoidal,2],AXIS["latitude",north],AXIS["longitude",east],
      ANGLEUNIT["degree",0.0174532925199433]]],
      TARGETCRS[GEOGCRS["t",DATUM["d",ELLIPSOID["e",6378137,298.257223563]],
      CS[ellipsoidal,2],AXIS["longitude",east],AXIS["latitude",north],
      ANGLEUNIT["degree",0.0174532925199433]]],
      ABRIDGEDTRANSFORMATION["t",METHOD["Geocentric translations"],PARAMETER["X",0]]]`;
    expect(getCRSAuthorityAxisOrder(bound)).toBe('yx');
  });

  test('unwraps a bound first component of a compound CRS', () => {
    const bound = `BOUNDCRS[SOURCECRS[GEOGCRS["source",CS[ellipsoidal,2],
      AXIS["latitude",north],AXIS["longitude",east]]],
      TARGETCRS[GEOGCRS["target",CS[ellipsoidal,2],AXIS["longitude",east],AXIS["latitude",north]]],
      ABRIDGEDTRANSFORMATION["t",METHOD["Geocentric translations"],PARAMETER["X",0]]]`;
    const compound = `COMPOUNDCRS["test",${bound},
      VERTCRS["height",VDATUM["v"],CS[vertical,1],AXIS["height",up],LENGTHUNIT["metre",1]]]`;
    expect(getCRSAuthorityAxisOrder(compound)).toBe('yx');
  });

  test('returns undefined without AXIS or for malformed WKT', () => {
    // WKT1 without AXIS: the authority order is not in the definition.
    const noAxis = `GEOGCS["WGS 84",DATUM["WGS_1984",SPHEROID["WGS 84",6378137,298.257223563]],
      PRIMEM["Greenwich",0],UNIT["degree",0.0174532925199433]]`;
    expect(getCRSAuthorityAxisOrder(noAxis)).toBeUndefined();
    expect(getCRSAuthorityAxisOrder('GEOGCRS["broken",')).toBeUndefined();
    const polar = `PROJCRS["UPS",BASEGEOGCRS["WGS 84",DATUM["d",ELLIPSOID["e",6378137,298.257223563]]],
      CONVERSION["c",METHOD["Polar Stereographic (variant A)"]],CS[Cartesian,2],
      AXIS["(E)",south,MERIDIAN[90,ANGLEUNIT["degree",0.0174532925199433]]],
      AXIS["(N)",south,MERIDIAN[180,ANGLEUNIT["degree",0.0174532925199433]]],LENGTHUNIT["metre",1]]`;
    expect(getCRSAuthorityAxisOrder(polar)).toBeUndefined();
  });
});

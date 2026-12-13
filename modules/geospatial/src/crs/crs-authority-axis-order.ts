// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors

import {getEPSGCode} from './crs-epsg-code';
import {normalizeCRSIdentifier} from './crs-identifier';
import type {ReadonlyCRSDefinition} from './spatial-reference';
import {inferCRSRepresentation} from './spatial-reference';
import {parseWKTCRS} from './wkt-crs';
import type {WKTCRSNode} from './wkt-crs';

/**
 * Order of the first two coordinates that a CRS authority defines.
 *
 * - `xy`: the first axis runs east or west.
 * - `yx`: the first axis runs north or south.
 */
export type CRSAuthorityAxisOrder = 'xy' | 'yx';

/**
 * EPSG geographic 2D CRSs that use coordinate system EPSG:6422 (ellipsoidal 2D CS; axes
 * latitude, longitude; orientations north, east; unit degree). The source of each entry is the
 * CRS record at `https://epsg.org/crs_<code>/`.
 */
const LATITUDE_FIRST_EPSG_CODES: ReadonlySet<number> = new Set([
  4148, // Hartebeesthoek94
  4167, // NZGD2000
  4171, // RGF93 v1
  4230, // ED50
  4258, // ETRS89
  4267, // NAD27
  4269, // NAD83
  4277, // OSGB36
  4283, // GDA94
  4314, // DHDN
  4326, // WGS 84
  4490, // China Geodetic Coordinate System 2000
  4612, // JGD2000
  4617, // NAD83(CSRS)
  4619, // SWEREF99
  4674, // SIRGAS 2000
  6318, // NAD83(2011)
  6668, // JGD2024
  7844 // GDA2020
]);

/**
 * EPSG projected CRSs whose first axis is northing. The source of each entry is the CRS record at
 * `https://epsg.org/crs_<code>/` and the coordinate system record that it names.
 */
const NORTHING_FIRST_EPSG_CODES: ReadonlySet<number> = new Set([
  // Coordinate system EPSG:4500: northing (N), easting (E).
  2193, // NZGD2000 / New Zealand Transverse Mercator 2000
  3006, // SWEREF99 TM
  3034, // ETRS89-extended / LCC Europe
  // Coordinate system EPSG:4531: northing (x), easting (y).
  2176, // ETRS89 / Poland CS2000 zone 5
  2177, // ETRS89 / Poland CS2000 zone 6
  2178, // ETRS89 / Poland CS2000 zone 7
  2179, // ETRS89 / Poland CS2000 zone 8
  2180, // ETRS89 / Poland CS92
  // Coordinate system EPSG:4532: northing (Y), easting (X).
  3035, // ETRS89-extended / LAEA Europe
  // Coordinate system EPSG:4530: northing (X), easting (Y).
  31466, // DHDN / 3-degree Gauss-Kruger zone 2
  31467, // DHDN / 3-degree Gauss-Kruger zone 3
  31468, // DHDN / 3-degree Gauss-Kruger zone 4
  31469 // DHDN / 3-degree Gauss-Kruger zone 5
]);

/** EPSG projected CRSs with southing (X or P) before westing (Y or M). */
const SOUTHING_FIRST_EPSG_CODES: ReadonlySet<number> = new Set([
  // EPSG:6501: southing (X), westing (Y).
  2065, 5224, 5513, 5515, 8044, 8045, 8352,
  // EPSG:6509: southing (P), westing (M).
  2963, 5017
]);

/** EPSG projected CRSs with westing (Y) before southing (X). */
const WESTING_FIRST_EPSG_CODES: ReadonlySet<number> = new Set([
  // EPSG:6502: German legal metres.
  29371, 29373, 29375, 29377, 29379, 29381, 29383, 29385,
  // EPSG:6503: metres.
  2046, 2047, 2048, 2049, 2050, 2051, 2052, 2053, 2054, 2055, 22275, 22277, 22279, 22281, 22283,
  22285, 22287, 22289, 22291, 22293
]);

/**
 * EPSG projected CRSs whose first axis is easting. EPSG:3857 uses coordinate system EPSG:4499
 * (easting (X), northing (Y)). The WGS 84 / UTM zones EPSG:32601-32660 and EPSG:32701-32760
 * use coordinate system EPSG:4400 (easting (E), northing (N)).
 */
function isEastingFirstEPSGCode(code: number): boolean {
  return code === 3857 || (code >= 32601 && code <= 32660) || (code >= 32701 && code <= 32760);
}

/**
 * OGC register CRSs with longitude first: CRS84 (WGS 84), CRS83 (NAD83), CRS27 (NAD27) and CRS84h
 * (WGS 84 with ellipsoidal height). The WMS 1.3 codes `CRS:84`, `CRS:83` and `CRS:27` normalize
 * to the first three.
 */
const LONGITUDE_FIRST_OGC_CRS: ReadonlySet<string> = new Set([
  'OGC:CRS84',
  'OGC:CRS83',
  'OGC:CRS27',
  'OGC:CRS84h'
]);

/** Maximum number of bound and compound CRS wrappers to follow. */
const MAX_CRS_WRAPPER_DEPTH = 4;

/**
 * Returns the axis order that the CRS authority defines for the first two coordinates.
 *
 * This is the order of the coordinate system in the CRS definition or in the authority registry.
 * OGC services and formats such as WMS 1.3, WMTS, WFS 2.0 and GML use it on the wire. It is not
 * the same as `CRSMetadata.axis` of a resolved CRS: that value gives the effective array order
 * of the engine, which uses longitude/easting first unless `enforceAxis` is set.
 *
 * - PROJJSON: the `direction` of the first two entries of `coordinate_system.axis`. A BoundCRS
 *   uses its `source_crs`. A CompoundCRS uses its first component.
 * - WKT1 and WKT2: the direction of the first two `AXIS` nodes of the root CRS, sorted by `ORDER`
 *   when every axis has one. Axes of a nested base CRS are ignored. A BOUNDCRS uses its
 *   SOURCECRS. A compound CRS uses its first component.
 * - Identifiers: a small built-in table. `OGC:CRS84` and its URN, URI and `CRS:84` forms give
 *   `xy`, as do EPSG:3857 and the WGS 84 UTM zones. EPSG geographic 2D CRSs such as EPSG:4326
 *   and EPSG:4258, and northing-first projected CRSs such as EPSG:3035, give `yx`. Known westing-first
 *   CRSs such as EPSG:2046 give `xy`, and known southing-first CRSs such as EPSG:5513 give
 *   `yx`. URN and URI forms are normalized with {@link normalizeCRSIdentifier}. A versioned EPSG URN or URI uses
 *   the entry of its code.
 *
 * PROJJSON and WKT definitions can nest up to four bound or compound CRS wrappers.
 *
 * The function does not look up a registry. It returns `undefined` when the order is unknown:
 * for an identifier that is not in the table, a PROJ string, malformed WKT, a definition without
 * axes, or axes that are not one east/west and one north/south axis (for example, geocentric
 * axes, or polar axes that have a meridian).
 *
 * @param definition - CRS identifier, WKT string or PROJJSON object.
 * @returns `xy`, `yx`, or `undefined` when the authority axis order is unknown.
 */
export function getCRSAuthorityAxisOrder(
  definition: ReadonlyCRSDefinition
): CRSAuthorityAxisOrder | undefined {
  if (typeof definition === 'object') {
    return definition ? getPROJJSONAxisOrder(definition) : undefined;
  }
  switch (inferCRSRepresentation(definition)) {
    case 'wkt':
      return getWKTAxisOrder(definition);
    case 'identifier':
      return getIdentifierAxisOrder(definition);
    default:
      return undefined;
  }
}

/** Looks up an identifier in the built-in table. */
function getIdentifierAxisOrder(identifier: string): CRSAuthorityAxisOrder | undefined {
  if (LONGITUDE_FIRST_OGC_CRS.has(normalizeCRSIdentifier(identifier.trim()))) return 'xy';
  const code = getEPSGCode(identifier);
  if (code === undefined) return undefined;
  if (
    LATITUDE_FIRST_EPSG_CODES.has(code) ||
    NORTHING_FIRST_EPSG_CODES.has(code) ||
    SOUTHING_FIRST_EPSG_CODES.has(code)
  ) {
    return 'yx';
  }
  return isEastingFirstEPSGCode(code) || WESTING_FIRST_EPSG_CODES.has(code) ? 'xy' : undefined;
}

/** One axis of a definition: its direction, and whether it names a meridian (polar axes). */
type AxisDirection = {direction: string; meridian: boolean};

/**
 * Classifies the first two axes. `xy` needs east/west then north/south, and `yx` the reverse.
 * An axis with a meridian is relative to that meridian, not to the map grid, so it is unknown.
 */
function classifyAxes(axes: readonly AxisDirection[]): CRSAuthorityAxisOrder | undefined {
  if (axes.length < 2 || axes[0].meridian || axes[1].meridian) return undefined;
  const first = axes[0].direction.toLowerCase();
  const second = axes[1].direction.toLowerCase();
  const isX = (direction: string) => direction === 'east' || direction === 'west';
  const isY = (direction: string) => direction === 'north' || direction === 'south';
  if (isX(first) && isY(second)) return 'xy';
  if (isY(first) && isX(second)) return 'yx';
  return undefined;
}

/** A plain object view of a PROJJSON value. */
type JSONObject = Readonly<Record<string, unknown>>;

function asObject(value: unknown): JSONObject | undefined {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as JSONObject)
    : undefined;
}

/** Reads `coordinate_system.axis[].direction` of a PROJJSON CRS. */
function getPROJJSONAxisOrder(definition: object): CRSAuthorityAxisOrder | undefined {
  let crs = asObject(definition);
  for (let depth = 0; crs; depth++) {
    const type = crs['type'];
    if (type !== 'BoundCRS' && type !== 'CompoundCRS') break;
    if (depth === MAX_CRS_WRAPPER_DEPTH) return undefined;
    if (type === 'BoundCRS') {
      crs = asObject(crs['source_crs']);
    } else {
      const components = crs['components'];
      crs = Array.isArray(components) ? asObject(components[0]) : undefined;
    }
  }
  const axes = asObject(crs?.['coordinate_system'])?.['axis'];
  if (!Array.isArray(axes)) return undefined;
  const directions: AxisDirection[] = [];
  for (const axis of axes.slice(0, 2)) {
    const direction = asObject(axis)?.['direction'];
    if (typeof direction !== 'string') return undefined;
    directions.push({direction, meridian: asObject(axis)?.['meridian'] !== undefined});
  }
  return classifyAxes(directions);
}

/** WKT keywords of a compound CRS: WKT2 `COMPOUNDCRS` and WKT1 `COMPD_CS`. */
const WKT_COMPOUND_KEYWORDS = new Set(['COMPOUNDCRS', 'COMPD_CS']);

/** Reads the `AXIS` nodes of the root CRS of a WKT string. */
function getWKTAxisOrder(text: string): CRSAuthorityAxisOrder | undefined {
  let crs: WKTCRSNode | undefined;
  try {
    crs = parseWKTCRS(text).root;
  } catch {
    return undefined;
  }
  for (let depth = 0; crs; depth++) {
    const keyword = crs.keyword.toUpperCase();
    if (keyword !== 'BOUNDCRS' && !WKT_COMPOUND_KEYWORDS.has(keyword)) break;
    if (depth === MAX_CRS_WRAPPER_DEPTH) return undefined;
    crs = keyword === 'BOUNDCRS' ? firstNode(findChild(crs, 'SOURCECRS')) : firstNode(crs);
  }
  if (!crs) return undefined;
  const axes = crs.values.filter(
    (value): value is WKTCRSNode => value.type === 'node' && value.keyword.toUpperCase() === 'AXIS'
  );
  const orders = axes.map(axis => {
    const order = findChild(axis, 'ORDER')?.values[0];
    return order?.type === 'number' ? order.value : undefined;
  });
  const sorted = orders.every(order => order !== undefined)
    ? axes
        .map((axis, index) => ({axis, order: orders[index] as number}))
        .sort((a, b) => a.order - b.order)
        .map(entry => entry.axis)
    : axes;
  const directions: AxisDirection[] = [];
  for (const axis of sorted.slice(0, 2)) {
    const direction = axis.values[1];
    if (direction?.type !== 'enumeration') return undefined;
    directions.push({
      direction: direction.value,
      meridian: findChild(axis, 'MERIDIAN') !== undefined
    });
  }
  return classifyAxes(directions);
}

/** Returns the first child node of a WKT node with one of the given keywords. */
function findChild(node: WKTCRSNode | undefined, keyword: string): WKTCRSNode | undefined {
  return node?.values.find(
    (value): value is WKTCRSNode => value.type === 'node' && value.keyword.toUpperCase() === keyword
  );
}

/** Returns the first child node of a WKT node. */
function firstNode(node: WKTCRSNode | undefined): WKTCRSNode | undefined {
  return node?.values.find((value): value is WKTCRSNode => value.type === 'node');
}

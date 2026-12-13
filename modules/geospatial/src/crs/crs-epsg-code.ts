// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors

import {normalizeCRSIdentifier} from './crs-identifier';

/** `EPSG:<code>` after normalization. A code has no leading zero. */
const EPSG_CODE = /^EPSG:([1-9]\d*)$/;
/**
 * A versioned EPSG URN (OGC 07-092r1). The version is numbers and dots, and can have more than
 * one colon-separated part: `urn:ogc:def:crs:EPSG:6.18:3:4326`.
 */
const VERSIONED_EPSG_URN = /^urn:ogc:def:crs:EPSG:[\d.]+(?::[\d.]+)*:([1-9]\d*)$/i;
/** A versioned EPSG URI of the OGC definition server: `http://www.opengis.net/def/crs/EPSG/9.9/4326`. */
const VERSIONED_EPSG_URI = /^https?:\/\/www\.opengis\.net\/def\/crs\/EPSG\/[\d.]+\/([1-9]\d*)\/?$/i;

/**
 * Returns the EPSG code of an EPSG identifier, in an unversioned or a versioned form.
 *
 * A versioned identifier names a revision of the same registry entry, so it gives the same code.
 * The identifier itself stays distinct: {@link normalizeCRSIdentifier} keeps the version.
 *
 * @param identifier - CRS identifier as written by a source or service.
 * @returns The EPSG code, or `undefined` when the identifier is not an EPSG identifier.
 */
export function getEPSGCode(identifier: string): number | undefined {
  const text = identifier.trim();
  const match =
    EPSG_CODE.exec(normalizeCRSIdentifier(text)) ||
    VERSIONED_EPSG_URN.exec(text) ||
    VERSIONED_EPSG_URI.exec(text);
  return match ? Number(match[1]) : undefined;
}

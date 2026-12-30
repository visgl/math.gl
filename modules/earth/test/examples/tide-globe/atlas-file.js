// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {decodeAtlas} from '../../../../../examples/earth/tide-globe/src/tide-atlas.js';

/** The atlas of the example. */
const ATLAS_URL = new URL(
  '../../../../../examples/earth/tide-globe/assets/tides.bin',
  import.meta.url
);

/** Read the atlas of the example. */
export function readAtlas() {
  const bytes = Uint8Array.from(gunzipSync(readFileSync(ATLAS_URL)));
  return decodeAtlas(bytes.buffer);
}

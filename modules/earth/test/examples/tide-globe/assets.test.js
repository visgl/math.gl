// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';

/** Read a file from the assets of the example. */
const readAsset = name =>
  readFileSync(new URL(`../../../../../examples/earth/tide-globe/assets/${name}`, import.meta.url));

test('each asset has a record of its source and its license', () => {
  for (const name of ['tides', 'etopo1']) {
    const record = JSON.parse(readAsset(`${name}.provenance.json`));
    const checksum = createHash('sha256')
      .update(readAsset(`${name}.bin`))
      .digest('hex');
    assert.equal(record.sha256, checksum, name);
    for (const key of ['dataset', 'source', 'license', 'reference', 'preprocessing']) {
      assert.ok(record[key], `${name}: ${key}`);
    }
  }
});

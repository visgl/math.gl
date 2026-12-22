// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
const {createRequire} = require('node:module');
const {dirname, join, resolve} = require('node:path');

/**
 * Return the browser entry of the apache-arrow copy that `@loaders.gl/core` loads.
 *
 * The workspace installs several apache-arrow copies: the root pins 17.0.0 for compatibility
 * tests, and `@loaders.gl/core` and `math.gl-parquet-loader` each get a nested 21.x. Arrow checks
 * `instanceof` against its own classes, so a `RecordBatch` created by `@loaders.gl/core` rejects
 * `Data` built by another copy ("RecordBatch constructor expects a [Schema, Data] pair"). Example
 * and website bundles alias every `apache-arrow` import to this entry so that they load one copy.
 * @returns Absolute path of the copy's `Arrow.dom.mjs`.
 */
module.exports = function getApacheArrowBrowserEntry() {
  const rootRequire = createRequire(resolve(__dirname, '../package.json'));
  const loadersRequire = createRequire(rootRequire.resolve('@loaders.gl/core'));
  return join(dirname(loadersRequire.resolve('apache-arrow')), 'Arrow.dom.mjs');
};

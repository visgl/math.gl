// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import {createRequire} from 'node:module';
import {defineConfig, loadConfigFromFile, mergeConfig} from 'vite';

const require = createRequire(import.meta.url);
const getMathGlSourceAliases = require('../scripts/math-gl-source-aliases.cjs');
const getApacheArrowBrowserEntry = require('../scripts/apache-arrow-browser-entry.cjs');

/** Preserve each example's Vite options while developing against workspace source. */
export default defineConfig(async environment => {
  const projectConfig = await loadConfigFromFile(environment, undefined, process.cwd());
  return mergeConfig(projectConfig?.config || {}, {
    // Aliases cover dependency optimization and worker bundles as well as application imports.
    resolve: {
      alias: [
        ...Object.entries(getMathGlSourceAliases()).map(([name, replacement]) => ({
          find: new RegExp(`^${name.replaceAll('.', '\\.')}(?=$|\\?)`),
          replacement
        })),
        // One apache-arrow copy, so Arrow data passes between loaders.gl and the Parquet loader.
        {find: /^apache-arrow$/, replacement: getApacheArrowBrowserEntry()}
      ]
    }
  });
});

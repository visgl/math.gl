// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import {expect, test as baseTest} from 'vitest';

// The browser projects also select this file, but it uses Node.js modules
const test = baseTest.skipIf(typeof window !== 'undefined');
const BROWSER_URL = 'https://app.example/main.js';

/** Bundles an entry for browsers and evaluates it without Node.js globals, as webpack does. */
async function loadInBrowserBundle(entry: string): Promise<Record<string, any>> {
  const {createRequire} = await import('node:module');
  const {fileURLToPath} = await import('node:url');
  const {runInNewContext} = await import('node:vm');
  const require = createRequire(import.meta.url);
  const {build} = require('esbuild');
  const getMathGlSourceAliases = require('../../../../scripts/math-gl-source-aliases.cjs');
  const {outputFiles} = await build({
    entryPoints: [fileURLToPath(new URL(`../../../${entry}`, import.meta.url))],
    alias: getMathGlSourceAliases(),
    bundle: true,
    write: false,
    platform: 'browser',
    format: 'iife',
    globalName: 'bundle',
    define: {'import.meta.url': JSON.stringify(BROWSER_URL)}
  });
  // In an ES module package, webpack replaces the typeof expression but keeps the variable
  const code = outputFiles[0].text.replace(/typeof __filename/g, '"string"');
  expect(code).toContain('"string"');
  return runInNewContext(`${code}; bundle`, {URL, TextEncoder, TextDecoder, setTimeout});
}

test('@math.gl/tasks/worker-utils loads in a webpack bundle for browsers', async () => {
  const {NullWorker} = await loadInBrowserBundle('tasks/src/worker-utils/index.ts');
  expect(NullWorker.worker).toBe(new URL('./workers/null-worker.js', BROWSER_URL).href);
});

test('@math.gl/geospatial/tasks loads in a webpack bundle for browsers', async () => {
  const {PrepareMapTask} = await loadInBrowserBundle('geospatial/src/tasks/index.ts');
  expect(PrepareMapTask.worker.create).toBeTypeOf('function');
});

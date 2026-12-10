// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {gzipSync} from 'node:zlib';
import {chromium} from 'playwright';
import {preview} from 'vite';
import {
  WOA23_MANIFEST_URL,
  WOA23_PREVIEW_URL
} from '../../../../../../examples/geospatial/bathymetry/src/profile-sources.js';

/** One offline WOA23 preview cell with a warm layer over cooler water. */
const manifest = {
  latitudes: [12],
  longitudes: [-160],
  depths: [0, 10, 20, 40, 60],
  temperature: {scale: 0.01, fill: -32768},
  salinity: {scale: 0.01, fill: 65535}
};
/** Little-endian preview values for temperature, then salinity. */
const values = [2000, 2000, 2000, 1000, 1000, 3500, 3500, 3500, 3500, 3500];
const body = Buffer.alloc(values.length * 2);
values.forEach((value, index) => body.writeUInt16LE(value, index * 2));

const server = await preview({
  configFile: false,
  root: fileURLToPath(
    new URL('../../../../../../examples/geospatial/bathymetry/', import.meta.url)
  ),
  preview: {host: '127.0.0.1', port: 0}
});
/** Chromium instance, if startup succeeds. */
let browser;
try {
  browser = await chromium.launch({
    args: ['--enable-unsafe-swiftshader'],
    executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH
  });
  const page = await browser.newPage({viewport: {width: 1200, height: 800}});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  let requests = 0;
  await page.route(WOA23_MANIFEST_URL, route => {
    requests++;
    return route.fulfill({json: manifest});
  });
  await page.route(WOA23_PREVIEW_URL, route => {
    requests++;
    return route.fulfill({body: gzipSync(body)});
  });

  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForFunction(() =>
    document.querySelector('[data-role=status]').textContent.includes('260,281')
  );
  const soundTab = page.getByRole('tab', {name: 'Sound speed'});
  const waterTab = page.getByRole('tab', {name: 'Water column'});
  const soundPanel = page.getByRole('tabpanel', {name: 'Sound speed'});
  const waterPanel = page.getByRole('tabpanel', {name: 'Water column'});
  assert.equal(await soundTab.getAttribute('aria-selected'), 'true');
  assert.equal(await waterPanel.isVisible(), false);
  // The resting tab is flat. On hover, @deck.gl-community/panels tints every unselected panel
  // button with an !important rule, which the tabs keep as shared hover feedback.
  assert.deepEqual(
    await waterTab.evaluate(tab => {
      const {borderTopWidth, backgroundColor} = getComputedStyle(tab);
      return {borderTopWidth, backgroundColor};
    }),
    {borderTopWidth: '0px', backgroundColor: 'rgba(0, 0, 0, 0)'}
  );
  assert.equal(await soundTab.evaluate(tab => getComputedStyle(tab).borderBottomWidth), '2px');

  await page.mouse.click(600, 400);
  const soundChart = soundPanel.locator('[data-role=profile-chart]');
  await soundChart.waitFor();
  assert.match(await soundPanel.textContent(), /12\.00°, -160\.00°/);
  const soundChartNode = await soundChart.elementHandle();
  await waterTab.click();
  await waterPanel.locator('[data-role=water-column-chart]').waitFor();
  assert.equal(await waterTab.getAttribute('aria-selected'), 'true');
  assert.equal(await soundPanel.isVisible(), false);
  assert.match(await waterPanel.textContent(), /12\.00°, -160\.00°/);
  assert.match(await waterPanel.textContent(), /Mixed-layer depth.*20\.3 m/s);
  assert.match(await waterPanel.textContent(), /Pycnocline depth.*30\.0 m/s);
  assert.equal(await waterPanel.locator('line.mixed-layer, circle.pycnocline').count(), 2);

  await waterTab.press('ArrowLeft');
  await soundChart.waitFor();
  assert.equal(await soundTab.getAttribute('aria-selected'), 'true');
  assert.equal(await soundTab.evaluate(tab => tab === document.activeElement), true);
  assert.equal(await waterPanel.isVisible(), false);
  assert.equal(
    await soundChart.evaluate((chart, originalChart) => chart === originalChart, soundChartNode),
    true
  );
  assert.equal(requests, 2, 'Switching tabs uses the loaded profile');
  await page.setViewportSize({width: 960, height: 800});
  assert.equal(await waterTab.evaluate(tab => getComputedStyle(tab).minHeight), '36px');
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  server.httpServer.closeAllConnections();
  await new Promise(resolve => server.httpServer.close(resolve));
}

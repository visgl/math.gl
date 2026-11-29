// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {serveExample} from '../../../../../test/examples/vite-server.mjs';

/** Intercept only the Terrarium basemap requests. */
const tileUrl = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/**';

/** A one-pixel Terrarium tile at 0.5 m, served in place of live imagery. */
const tile = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4AWNoYGj4DwAEBAIAcVS4CQAAAABJRU5ErkJggg==',
  'base64'
);

const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH,
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
});
try {
  const server = await serveExample('earth/tides');
  try {
    const page = await browser.newPage({viewport: {width: 1000, height: 800}});
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route(tileUrl, route =>
      route.fulfill({
        contentType: 'image/png',
        headers: {'access-control-allow-origin': '*'},
        body: tile
      })
    );
    await page.clock.setFixedTime(new Date('2026-12-31T00:24:00Z'));
    const canvas = page.locator('canvas[data-role="map"]');
    const readout = page.locator('[data-role="time-readout"]');
    const slider = page.locator('[data-role="time-slider"]');

    const [tileResponse] = await Promise.all([
      page.waitForResponse(tileUrl),
      page.goto(server.url)
    ]);
    assert.ok(tileResponse.ok(), 'The map requests relief tiles');
    await canvas.waitFor({state: 'visible'});
    assert.equal(await page.evaluate(() => '__tides' in window), false);

    await page.goto(new URL('?test', server.url).href);
    await canvas.waitFor({state: 'visible'});
    assert.equal(await readout.textContent(), '2026-12-31 00:00 UTC');
    const initialColor = await page.evaluate(() => window.__tides.getStationColor('9414290'));
    assert.equal(initialColor?.length, 3);

    await slider.fill('180');
    assert.equal(await readout.textContent(), '2026-12-31 03:00 UTC');
    await slider.fill('360');
    const laterColor = await page.evaluate(() => window.__tides.getStationColor('9414290'));
    assert.equal(laterColor?.length, 3);
    assert.notDeepEqual(laterColor, initialColor);
    assert.deepEqual(errors, []);
  } finally {
    await server.close();
  }
} finally {
  await browser.close();
}

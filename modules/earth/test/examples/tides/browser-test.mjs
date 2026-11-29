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

    await slider.fill('0');
    const overviewPosition = await page.waitForFunction(() =>
      window.__tides?.getStationPosition('9414290')
    );
    const [overviewX, overviewY] = await overviewPosition.jsonValue();
    // The San Francisco and Alameda markers overlap at the overview zoom.
    await page.mouse.move(overviewX, overviewY);
    for (let step = 0; step < 3; step++) await page.mouse.wheel(0, -600);
    const position = await page.waitForFunction(() => {
      const [sfX, sfY] = window.__tides.getStationPosition('9414290');
      const [alamedaX, alamedaY] = window.__tides.getStationPosition('9414750');
      return Math.hypot(sfX - alamedaX, sfY - alamedaY) > 20 && [sfX, sfY];
    });
    const [x, y] = await position.jsonValue();
    const panel = page.locator('[data-role="station-panel"]');
    const heading = panel.getByRole('heading', {name: /San Francisco.*9414290/});
    await canvas.click({position: {x, y}});
    await heading.waitFor();

    const marker = panel.locator('[data-role="current-time-marker"]');
    const initialMarkerX = await marker.getAttribute('cx');
    await slider.fill('180');
    assert.notEqual(await marker.getAttribute('cx'), initialMarkerX);
    await slider.fill('0');

    const curve = panel.locator('[data-role="station-curve"] polyline');
    const nextHigh = panel.locator('[data-role="next-high"] time').first();
    const nextLow = panel.locator('[data-role="next-low"] time').first();
    const initialCurve = await curve.getAttribute('points');
    const initialHigh = await nextHigh.textContent();
    const initialLow = await nextLow.textContent();

    await page.locator('[data-role="date"]').fill('2027-01-03');
    assert.equal(await readout.textContent(), '2027-01-03 00:00 UTC');
    assert.notEqual(await curve.getAttribute('points'), initialCurve);
    assert.notEqual(await nextHigh.textContent(), initialHigh);
    assert.notEqual(await nextLow.textContent(), initialLow);
    assert.match(await nextHigh.getAttribute('datetime'), /^2027-01-03T/);

    await canvas.click({position: {x: 420, y: 650}});
    await heading.waitFor({state: 'detached'});
    assert.equal(await panel.textContent(), '');
    assert.deepEqual(errors, []);
  } finally {
    await server.close();
  }
} finally {
  await browser.close();
}

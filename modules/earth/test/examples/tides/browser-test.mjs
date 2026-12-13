// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import assert from 'node:assert/strict';
import {PNG} from 'pngjs';
import {chromium} from 'playwright';
import {expect} from 'playwright/test';
import {serveExample} from '../../../../../test/examples/vite-server.mjs';

/** Intercept only the Terrarium basemap requests. */
const tileUrl = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/**';

/**
 * Test location on the north shore of Angel Island near Richardson Bay. The
 * texel from AWS Terrarium tile 12/655/1581, column 15, row 208, decodes to
 * 0.859375 m. The test replays that value without validating its vertical datum.
 */
const flat = [-122.426319, 37.870382];

/** Replay the selected Terrarium texel everywhere so the browser test can run offline. */
const image = new PNG({width: 1, height: 1});
image.data.set([128, 0, 220, 255]);
const tile = PNG.sync.write(image);

/** Read the composited map pixel at a geographic coordinate. */
async function readMapPixel(page, [longitude, latitude]) {
  const [x, y] = await page.evaluate(
    ([lng, lat]) => window.__tides.getMapPosition(lng, lat),
    [longitude, latitude]
  );
  const pixel = await page.screenshot({
    clip: {x: Math.floor(x), y: Math.floor(y), width: 1, height: 1},
    scale: 'css'
  });
  return Array.from(PNG.sync.read(pixel).data.subarray(0, 3));
}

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
    let tileRequests = 0;
    await page.route(tileUrl, route => {
      tileRequests++;
      return route.fulfill({
        contentType: 'image/png',
        headers: {'access-control-allow-origin': '*'},
        body: tile
      });
    });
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
    for (const invalidDate of ['1800-01-01', '2200-12-29', '2201-01-01']) {
      await page.locator('[data-role="date"]').fill(invalidDate);
      assert.equal(await page.locator('[data-role="date"]').inputValue(), '2027-01-03');
      assert.equal(await readout.textContent(), '2027-01-03 00:00 UTC');
    }

    await canvas.click({position: {x: 420, y: 650}});
    await heading.waitFor({state: 'detached'});
    assert.equal(await panel.textContent(), '');

    const bayNote = page.locator('[data-role="bay-note"]');
    const centralBay = {longitude: -122.42, latitude: 37.82, zoom: 12};
    await page.evaluate(view => window.__tides.setViewState(view), centralBay);
    await expect(bayNote).toBeVisible();
    await expect(bayNote).toContainText('central bay only');
    await expect(bayNote).toContainText('Wet/dry shading is illustrative');

    // In the window starting Jan 3, these times give about −0.10 m and 1.90 m NAVD88.
    await slider.fill('2860');
    await expect.poll(() => readMapPixel(page, flat)).toEqual([222, 194, 138]);
    await page.waitForFunction(() => window.__tides.isReliefLoaded());
    const loadedRequests = tileRequests;
    await slider.fill('2430');
    await expect.poll(() => readMapPixel(page, flat)).toEqual([41, 107, 148]);
    assert.equal(tileRequests, loadedRequests, 'Scrubbing the tide reuses loaded terrain');

    // At the same zoom and tide, the visible area just south of the box uses normal relief.
    await expect.poll(() => readMapPixel(page, [-122.42, 37.775])).toEqual([92, 107, 89]);

    const southBay = {longitude: -122.25, latitude: 37.55, zoom: 12};
    await page.evaluate(view => window.__tides.setViewState(view), southBay);
    await expect(bayNote).toBeHidden();
    await page.waitForFunction(() => window.__tides.isReliefLoaded());
    await expect.poll(() => readMapPixel(page, [southBay.longitude, southBay.latitude]))
      .toEqual([92, 107, 89]);
    assert.equal(await page.evaluate(() => window.__tides.isLayerDrawn('bay-outline')), false);

    // Leaving and re-entering the close-up must draw a live outline again.
    await page.evaluate(view => window.__tides.setViewState(view), centralBay);
    await expect(bayNote).toBeVisible();
    await page.waitForFunction(() => window.__tides.isLayerDrawn('bay-outline'));
    assert.deepEqual(errors, []);
  } finally {
    await server.close();
  }
} finally {
  await browser.close();
}

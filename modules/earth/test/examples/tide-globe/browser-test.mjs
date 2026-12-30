// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import assert from 'node:assert/strict';
import {PNG} from 'pngjs';
import {chromium} from 'playwright';
import {expect as baseExpect} from 'playwright/test';
import {RANGE_PALETTE, getTideColor} from '../../../../../examples/earth/tide-globe/src/colors.js';
import {getDistance} from '../../../../../examples/earth/tide-globe/src/geodesy.js';
import {PLACES} from '../../../../../examples/earth/tide-globe/src/places.js';
import {formatHeight} from '../../../../../examples/earth/tide-globe/src/readout.js';
import {sampleAtlas} from '../../../../../examples/earth/tide-globe/src/tide-atlas.js';
import {
  getFactors,
  getHeight,
  getLargestHeight
} from '../../../../../examples/earth/tide-globe/src/tide-model.js';
import {serveExample} from '../../../../../test/examples/vite-server.mjs';
import {readAtlas} from './atlas-file.js';

/** Longest time for a result, ms. A picture needs some seconds without a GPU. */
const TIMEOUT = 60000;
/** Assertions with this time. */
const expect = baseExpect.configure({timeout: TIMEOUT});
/** The requests for terrain tiles. The test does not use the network. */
const TILE_URL = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/**';
/** Depth of the seabed in the tiles, m. */
const DEPTH = 1000;
/** A tile with a flat seabed: 124·256 + 24 − 32768 = −1000 m. */
const image = new PNG({width: 256, height: 256});
for (let i = 0; i < image.data.length; i += 4) image.data.set([124, 24, 0, 255], i);
/** The bytes of this tile. */
const TILE = PNG.sync.write(image);

/** The date of the example in this test. */
const TIME = Date.UTC(2026, 11, 26, 12);
/** Color of the high water of M2. */
const HIGH_WATER = [1, 0.86, 0.62];
/** Number of lines of equal height between the mean sea level and the last color. */
const CONTOUR_COUNT = 6;

/** The expected values come from the data of the example. */
const atlas = readAtlas();
/** Factors of the date of this test. */
const factors = getFactors(atlas.names, TIME);
/** The first place of the menu, and a place with a cut. */
const [world, channel] = ['world', 'channel'].map(name => PLACES.find(({id}) => id === name));

/** Return a place with its tidal constants. */
const createSample = ([longitude, latitude]) => ({
  longitude,
  latitude,
  parts: sampleAtlas(atlas, longitude, latitude)
});

/** Return the largest change of the height in 0.2° around a place, m. */
function getChange(longitude, latitude) {
  const [height, ...others] = [
    [0, 0],
    [0.2, 0],
    [-0.2, 0],
    [0, 0.2],
    [0, -0.2]
  ].map(([x, y]) => {
    const {parts} = createSample([longitude + x, latitude + y]);
    return parts ? getHeight(parts, factors) : Number.POSITIVE_INFINITY;
  });
  return Math.max(...others.map(other => Math.abs(other - height)));
}

/** Places in the world view. */
const worldSamples = [];
for (let longitude = -80; longitude <= 10; longitude += 5) {
  for (let latitude = -20; latitude <= 65; latitude += 5) {
    // A place without data has no number here.
    if (!(getChange(longitude, latitude) < 0.05)) continue;
    worldSamples.push(createSample([longitude, latitude]));
  }
}
/** Places of the world view in the fine grids of Fundy, the English Channel and the North Sea. */
const fineSamples = [
  [-68.25, 45.75],
  [-64.75, 44.25],
  [-7.25, 52.75],
  [2.5, 50.25],
  [-1.5, 51.5],
  [-1.25, 53]
].map(createSample);
/**
 * Places in the Black Sea, the Baltic Sea and the Gulf of Finland. M2 has an amplitude of 10, 15 and
 * 25 mm. All places around them have the same phase, with high water at 14:02 UTC on this date.
 */
const flatSamples = [
  [32.25, 42],
  [17.75, 55],
  [30.5, 59.75]
].map(createSample);
/** Places on lines of equal height. */
const heightLines = [
  [-25.74, 40],
  [-26.48, 35],
  [-38.26, 45],
  [-37.67, 40]
].map(createSample);
/** Places on lines of equal phase. At the first two, the angle jumps from 180° to −180°. */
const phaseLines = [
  [-15.5, -10],
  [-27.33, 60],
  [-30.65, 40],
  [-22.03, 50]
].map(createSample);
/** Places in front of the cut in the English Channel. */
const channelSamples = [
  // In the zone between the coarse grid and the fine grid.
  [-3, 48.125],
  [-2.75, 48.125],
  [-1, 48.125],
  [-4.25, 48.75],
  [-3.75, 48.75],
  [-3, 48.875],
  [-2, 48.75],
  [-1.25, 49.375],
  [-0.75, 48.75],
  [0.25, 49.75]
].map(createSample);

/** Return the distance from the nearest whole number. */
const getRest = value => Math.abs(value - Math.round(value));
/** Return a color between two colors. */
const mix = (a, b, t) => a.map((value, i) => value + t * (b[i] - value));

/** Return the expected color of a height, or null near a line of equal height. */
function getHeightColor({parts}, limit) {
  const height = getHeight(parts, factors);
  return getRest((height * CONTOUR_COUNT) / limit) < 0.2 ? null : getTideColor(height, limit);
}

/** Return the phase of M2, and the part of its period since the last high water. */
function getPhase({parts}, [cosine, sine] = factors) {
  const phase = Math.atan2(parts[1], parts[0]);
  const turns = (Math.atan2(sine, cosine) - phase) / (2 * Math.PI);
  return {phase, age: turns - Math.floor(turns)};
}

/** Return true near a line of equal phase, and near the edge of the bright line. */
function isNearLine(sample) {
  const {phase, age} = getPhase(sample);
  return getRest((phase * 6) / Math.PI) < 0.25 || age > 0.98;
}

/** Return the expected color of a range beside the lines. */
function getRangeColor(sample, limit, now) {
  const {parts} = sample;
  const position = (4 * 2 * getLargestHeight(atlas.names, parts, TIME)) / limit;
  const i = Math.min(3, Math.floor(position));
  const color = mix(RANGE_PALETTE[i], RANGE_PALETTE[i + 1], Math.min(1, position - i));
  // The bright line starts at an amplitude of 10 mm, and is complete at 20 mm.
  const t = Math.min(1, Math.max(0, 100 * Math.hypot(parts[0], parts[1]) - 1));
  const share = t * t * (3 - 2 * t);
  return mix(color, HIGH_WATER, share * 0.85 * Math.exp(-24 * getPhase(sample, now).age));
}

/**
 * Take a picture of the globe.
 * @returns {Promise<(i: number, dx?: number, dy?: number) => number[] | null>} Returns the color of a
 *   pixel near the place `i`, or null outside the picture.
 */
async function takePicture(page, samples) {
  const places = samples.map(({longitude, latitude}) => ({longitude, latitude}));
  const positions = await page.evaluate(
    list => list.map(place => window.__tideGlobe.project(place)),
    places
  );
  const {width, height, data} = PNG.sync.read(await page.screenshot({scale: 'css'}));
  return (i, dx = 0, dy = 0) => {
    const [x, y] = [Math.floor(positions[i][0]) + dx, Math.floor(positions[i][1]) + dy];
    if (!(x >= 0 && x < width && y >= 0 && y < height)) return null;
    return Array.from(data.subarray(4 * (y * width + x), 4 * (y * width + x) + 3));
  };
}

/** Take pictures until the condition is true at all places. */
async function expectAll(page, samples, isCorrect) {
  /** Return the places where the condition is false. */
  const findErrors = async () => {
    const getPixel = await takePicture(page, samples);
    return samples
      .filter((sample, i) => !isCorrect(sample, (dx, dy) => getPixel(i, dx, dy)))
      .map(({longitude, latitude}) => [longitude, latitude]);
  };
  await expect.poll(findErrors).toEqual([]);
}

/** Compare the colors on the globe with the expected colors, at a number of places or more. */
async function checkColors(page, samples, getColor, count) {
  const expected = samples.flatMap(sample => {
    const color = getColor(sample);
    return color ? [{...sample, color}] : [];
  });
  assert.ok(expected.length >= count, `${expected.length} places`);
  await expectAll(page, expected, ({color}, getPixel) => {
    const pixel = getPixel();
    return pixel && color.every((value, k) => Math.abs(255 * value - pixel[k]) <= 8);
  });
}

/** Look for a bright line without gaps at each place. The colors are those without the line. */
async function checkLines(page, samples, getColor) {
  const steps = [-3, -2, -1, 0, 1, 2, 3];
  await expectAll(page, samples, (sample, getPixel) => {
    const [red] = getColor(sample);
    /** Return true if a pixel is on the line. */
    const isBright = (dx, dy) => getPixel(dx, dy)?.[0] > 255 * red + 20;
    return (
      steps.every(dy => steps.some(dx => isBright(dx, dy))) ||
      steps.every(dx => steps.some(dy => isBright(dx, dy)))
    );
  });
}

/** A browser without a GPU. */
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH,
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
});
/** Messages of errors that the example did not catch. */
const errors = [];

/** Answer a request for a terrain tile with the tile of this test. */
const sendTile = route =>
  route.fulfill({
    contentType: 'image/png',
    headers: {'access-control-allow-origin': '*'},
    body: TILE
  });
/** Return true if a request is for the seabed of a cut. The globe uses tiles with a lower zoom. */
const isSeabed = route => route.request().url().includes('/terrarium/8/');
/** Return true if a request is for the coast of the first test, at the zoom of the world view. */
const isCoast = route => route.request().url().endsWith('/3/3/2.png');
/** Return true if the example stopped a request. */
const isStopped = route => /ABORTED/.test(route.request().failure()?.errorText);

/** Open the example with a fixed date. */
async function openExample(url, options) {
  const page = await browser.newPage({viewport: {width: 1000, height: 700}, ...options});
  page.setDefaultTimeout(TIMEOUT);
  page.on('pageerror', error => errors.push(error.message));
  /** The requests that wait for an answer, or null: each request gets an answer immediately. */
  let held = null;
  await page.route(TILE_URL, route => (held ? void held.push(route) : sendTile(route)));
  await page.clock.setFixedTime(new Date(TIME));
  return {
    page,
    control: role => page.locator(`[data-role="${role}"]`),
    open: () => page.goto(url),
    /** Hold the next requests for terrain tiles. Return the list, which gets more requests. */
    holdTiles: () => {
      held = [];
      return held;
    },
    /** Answer all requests. */
    releaseTiles: async () => {
      const routes = held;
      held = null;
      await Promise.all(routes.filter(route => !isStopped(route)).map(sendTile));
    }
  };
}

try {
  const server = await serveExample('earth/tide-globe');
  try {
    const url = new URL('?test', server.url).href;

    // The time runs at the start. The button "Now" stops it.
    const first = await openExample(server.url);
    await first.open();
    await expect(first.control('play')).toHaveText('Pause');
    await expect(first.control('clock-text')).toHaveText(/^(?!12:00)\d\d:\d\d UTC$/);
    assert.equal(await first.page.evaluate(() => '__tideGlobe' in window), false);
    await first.control('now').click();
    await expect(first.control('play')).toHaveText('Play');
    await expect(first.control('clock-text')).toHaveText('12:00 UTC');
    await first.page.close();

    // The text at the pointer changes when a terrain tile replaces the coarse relief, which has land
    // at the second place. A tile that did not load has a message until it is not in the view.
    const second = await openExample(url, {reducedMotion: 'reduce'});
    const tiles = second.holdTiles();
    await second.open();
    await expect.poll(() => tiles.length).toBeGreaterThan(1);
    for (const [place, isVisible] of [
      [{longitude: -30, latitude: 40}, true],
      [{longitude: -2, latitude: 51.5}, false]
    ]) {
      const position = await second.page.evaluate(at => window.__tideGlobe.project(at), place);
      await second.page.mouse.move(...position);
      await expect(second.control('readout')).toBeVisible({visible: isVisible});
    }
    const failure = tiles.find(route => !isCoast(route));
    tiles.splice(tiles.indexOf(failure), 1);
    await failure.abort();
    await second.releaseTiles();
    await expect(second.control('readout')).toBeVisible();
    await expect(second.control('status')).toHaveText('Some parts of the relief did not load.');
    await second.control('place').selectOption('channel');
    await expect(second.control('status')).toHaveText('');
    await second.page.close();

    // With reduced motion, the time stands still and the camera does not fly.
    const {page, control, open, holdTiles, releaseTiles} = await openExample(url, {
      reducedMotion: 'reduce'
    });
    await open();
    await expect(control('play')).toHaveText('Play');
    await expect(control('clock-text')).toHaveText('12:00 UTC');
    await page.waitForFunction(() => window.__tideGlobe.isLoaded());
    const {height: heightLimit, range: rangeLimit} = world.limits;
    await checkColors(page, worldSamples, sample => getHeightColor(sample, heightLimit), 100);
    await checkColors(page, fineSamples, sample => getHeightColor(sample, heightLimit), 6);
    await checkLines(page, heightLines, ({parts}) =>
      getTideColor(getHeight(parts, factors), heightLimit)
    );
    await page.locator('input[value="range"]').check({force: true});
    await expect(control('legend-title')).toHaveText('Upper limit of the tidal range');
    /** Return the expected color, or null near a line. */
    const getColor = sample => (isNearLine(sample) ? null : getRangeColor(sample, rangeLimit));
    await checkColors(page, worldSamples, getColor, 60);
    await checkLines(page, phaseLines, sample => getRangeColor(sample, rangeLimit));
    // A place where the phase does not change is not a line.
    await control('clock').fill(String(14 * 60 + 20));
    const later = getFactors(atlas.names, Date.UTC(2026, 11, 26, 14, 20));
    await checkColors(page, flatSamples, sample => getRangeColor(sample, rangeLimit, later), 3);
    await control('clock').fill(String(12 * 60));
    await page.locator('input[value="height"]').check({force: true});

    // A place with a cut. The camera is near, so the globe uses the fine grid.
    await control('place').selectOption('channel');
    await page.waitForFunction(() => window.__tideGlobe.getCut()?.columns[0].depth > 900);
    const {height: channelLimit} = channel.limits;
    await checkColors(page, channelSamples, sample => getHeightColor(sample, channelLimit), 10);
    const [wallX, wallY] = await page.evaluate(() => {
      const {columns, seabedBand} = window.__tideGlobe.getCut();
      return window.__tideGlobe.project(columns[160], seabedBand / 2);
    });
    await page.mouse.move(wallX, wallY);
    await expect(control('readout')).toContainText(`${DEPTH} m deep`);

    // The limits of the tide on the cut are those of the current year.
    const {highest} = await page.evaluate(() => window.__tideGlobe.getCut());
    await control('date').fill('2034-06-01');
    await page.waitForFunction(last => window.__tideGlobe.getCut().highest > last, highest);
    await control('date').fill('2026-12-26');

    // The two ends of the cut stay in a window that gets narrow.
    await page.setViewportSize({width: 400, height: 700});
    await page.waitForFunction(() => {
      const {columns} = window.__tideGlobe.getCut();
      const ends = [columns[0], columns.at(-1)].map(end => window.__tideGlobe.project(end)[0]);
      return ends[0] > 0 && ends[1] > ends[0] + 200 && ends[1] < 400;
    });
    await page.setViewportSize({width: 1000, height: 700});

    // Another place stops the requests for the seabed. No message and no cut come later.
    const left = holdTiles();
    await control('place').selectOption('bristol');
    await expect.poll(() => left.filter(isSeabed).length).toBeGreaterThan(1);
    await expect(control('status')).toHaveText('Loading the seabed…');
    await control('place').selectOption('world');
    await expect.poll(() => left.filter(isSeabed).every(isStopped)).toBe(true);
    await releaseTiles();
    await expect(control('status')).toHaveText('');
    await expect(control('line-text')).toHaveText('');
    await page.waitForFunction(() => window.__tideGlobe.getCut() === null);

    // The text at the pointer has the height at this place.
    const place = {longitude: -30, latitude: 40};
    const [x, y] = await page.evaluate(at => window.__tideGlobe.project(at), place);
    await page.mouse.move(x, y);
    /** Return the text for the height at a time. */
    const getText = time =>
      formatHeight(
        getHeight(
          sampleAtlas(atlas, place.longitude, place.latitude),
          getFactors(atlas.names, time)
        )
      );
    await expect(control('readout')).toContainText(getText(TIME));
    await expect(control('readout')).toContainText(/(High|Low) water in/);
    await control('clock').fill('0');
    await expect(control('clock-text')).toHaveText('00:00 UTC');
    await expect(control('readout')).toContainText(getText(Date.UTC(2026, 11, 26)));
    await control('date').fill('2027-01-03');
    await expect(control('readout')).toContainText(getText(Date.UTC(2027, 0, 3)));

    // A new line. Its points are visible before the seabed is there.
    holdTiles();
    await control('new-line').click();
    await expect(control('line-text')).toHaveText('Click the sea to start');
    const line = [
      {longitude: -40, latitude: 20},
      {longitude: -30, latitude: 40}
    ];
    for (const point of line) {
      const position = await page.evaluate(at => window.__tideGlobe.project(at), point);
      await page.mouse.move(...position);
      // The movement of the mouse draws a frame, but the click must draw the point.
      await page.evaluate(
        () => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))
      );
      await page.mouse.down();
      await page.mouse.up();
      await checkColors(page, [point], () => [1, 1, 1], 1);
    }
    await expect(control('line-text')).toHaveText(/Length/);
    const length = Number.parseInt((await control('line-text').textContent()).slice(8), 10);
    const expected = getDistance(...line) / 1000;
    assert.ok(Math.abs(length - expected) < 0.02 * expected, `${length} km, not ${expected} km`);
    await releaseTiles();
    await page.waitForFunction(() => window.__tideGlobe.getCut()?.columns.length > 300);
    await expect(control('status')).toHaveText('');
    // The end of the drawing does not load the seabed again.
    holdTiles();
    await control('new-line').click();
    await expect(control('new-line')).toHaveText('New cut');
    assert.equal(await control('status').textContent(), '');
    await releaseTiles();

    // The coarse relief replaces the seabed after one error, and the other requests stop.
    const failed = holdTiles();
    await control('place').selectOption('tonkin');
    await expect.poll(() => failed.filter(isSeabed).length).toBeGreaterThan(1);
    await failed.find(isSeabed).abort('aborted');
    await expect.poll(() => failed.filter(isSeabed).every(isStopped)).toBe(true);
    await expect(control('status')).toContainText('The seabed of the cut has few details');
    await page.waitForFunction(() => window.__tideGlobe.getCut()?.deepest < 1000);
    await releaseTiles();

    // The animation stops at the last date.
    await control('date').fill('2200-12-31');
    await control('speed').selectOption('24');
    await control('play').click();
    await expect(control('clock-text')).toHaveText('23:59 UTC');
    await expect(control('play')).toHaveText('Play');
    assert.deepEqual(errors, []);
  } finally {
    await server.close();
  }
} finally {
  await browser.close();
}

// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import assert from 'node:assert/strict';
import test from 'node:test';
import {getHeightFromSeaPressure} from '@math.gl/earth/ocean';
import {computeSoundProfile} from '../../../../../examples/geospatial/bathymetry/src/sound-profile.js';
import {renderWaterColumn} from '../../../../../examples/geospatial/bathymetry/src/water-column-panel.js';
import {computeWaterColumn} from '../../../../../examples/geospatial/bathymetry/src/water-column.js';

/** A warm surface layer and a cold deep layer with a step between 20 and 40 m. */
const twoLayer = {
  depths: [0, 10, 20, 40, 60],
  temperature: [20, 20, 20, 10, 10],
  practicalSalinity: [35, 35, 35, 35, 35]
};
/** Location and cutoff that keep the full two-layer profile. */
const options = {latitude: 30, seafloorDepth: 60};

test('the mixed-layer depth interpolates the first density threshold crossing', () => {
  const result = computeWaterColumn(twoLayer, options);
  // At 10 m, σ₀ is 24.76587 kg/m³, so the threshold is 24.79587 kg/m³.
  // The 20 and 40 m anomalies are 24.76636 and 26.95490 kg/m³.
  const expected = 20 + (20 * (24.79587 - 24.76636)) / (26.9549 - 24.76636);
  assert.ok(Math.abs(result.mixedLayerDepth - expected) < 0.00001);
});

test('the pycnocline is at the midpoint pressure of the density step', () => {
  const {levels, midpoints, pycnocline} = computeWaterColumn(twoLayer, options);
  const pressure = (levels[2].seaPressure + levels[3].seaPressure) / 2;
  assert.equal(pycnocline, midpoints[2]);
  assert.equal(pycnocline.seaPressure, pressure);
  assert.equal(pycnocline.depth, -getHeightFromSeaPressure(pressure, options.latitude));
  assert.ok(Math.abs(pycnocline.depth - 30) < 0.001);
  assert.ok(Math.abs(pycnocline.frequencyCph - 18.55) < 0.01);
});

test('domain failures at conversion and at sample pressure are dropped before N²', () => {
  const profile = {
    depths: [0, 10, 20, 1500, 1800],
    temperature: [20, 20, 18, 35, 10],
    practicalSalinity: [35, -1, 35, 35, 35]
  };
  const result = computeWaterColumn(profile, {...options, seafloorDepth: 1800});
  assert.deepEqual(
    result.levels.map(level => level.depth),
    [0, 20, 1800]
  );
  assert.equal(result.midpoints.length, 2);
  assert.equal(result.droppedLevels, 2);
  assert.equal(result.hasReferenceDepth, true);
  // The density curve is linear from 0 to 20 m, so the same slope applies below 10 m.
  const densityIncrease = result.levels[1].sigma0 - result.levels[0].sigma0;
  assert.ok(Math.abs(result.mixedLayerDepth - (10 + (20 * 0.03) / densityIncrease)) < 1e-10);
});

test('fewer than two valid levels return null', () => {
  const profile = {...twoLayer, practicalSalinity: [35, -1, -1, -1, -1]};
  assert.equal(computeWaterColumn(profile, options), null);
  assert.equal(computeWaterColumn(profile, {...options, seafloorDepth: 0}), null);
});

test('the panel shows why it cannot draw a chart with fewer than two valid levels', () => {
  const panel = {innerHTML: ''};
  renderWaterColumn(panel, null, {...options, longitude: 0});
  assert.match(panel.innerHTML, /needs at least two levels within the TEOS-10 range/);
  assert.doesNotMatch(panel.innerHTML, /<svg/);
});

test('the two profiles share the interpolated seafloor cutoff', () => {
  const cutoff = {...options, seafloorDepth: 25};
  const sound = computeSoundProfile(twoLayer, {...cutoff, frequency: 12000});
  const water = computeWaterColumn(twoLayer, cutoff);
  assert.equal(water.levels.at(-1).depth, 25);
  assert.deepEqual(
    water.levels.map(({depth, seaPressure}) => ({depth, seaPressure})),
    sound.levels.map(({depth, seaPressure}) => ({depth, seaPressure}))
  );
});

test('the mixed-layer depth distinguishes a missing reference from a missing crossing', () => {
  const shallow = computeWaterColumn(twoLayer, {...options, seafloorDepth: 5});
  assert.equal(shallow.hasReferenceDepth, false);
  assert.equal(shallow.mixedLayerDepth, null);
  const noCrossing = computeWaterColumn(twoLayer, {...options, seafloorDepth: 20});
  assert.equal(noCrossing.hasReferenceDepth, true);
  assert.equal(noCrossing.mixedLayerDepth, null);
});

test('an all-negative N² profile plots zero frequency and has no pycnocline', () => {
  const profile = {
    depths: [0, 10, 20],
    temperature: [10, 10, 10],
    practicalSalinity: [37, 35, 34.9]
  };
  const result = computeWaterColumn(profile, options);
  assert.ok(result.midpoints.every(level => level.nSquared < 0 && level.frequencyCph === 0));
  assert.equal(result.pycnocline, null);
  const panel = {innerHTML: ''};
  renderWaterColumn(panel, result, {...options, longitude: 0});
  assert.doesNotMatch(panel.innerHTML, /class="pycnocline"|Pycnocline depth|Max N/);
  assert.match(panel.innerHTML, /<p>No stable stratification detected\.<\/p>/);
});

test('the only positive N² interval is the pycnocline', () => {
  const profile = {
    depths: [0, 10, 20, 40],
    temperature: [10, 10, 10, 10],
    practicalSalinity: [35, 34.9, 36, 35]
  };
  const {midpoints, pycnocline} = computeWaterColumn(profile, options);
  assert.ok(midpoints[0].nSquared < 0);
  assert.ok(midpoints[1].nSquared > 0);
  assert.ok(midpoints[2].nSquared < 0);
  assert.equal(pycnocline, midpoints[1]);
});

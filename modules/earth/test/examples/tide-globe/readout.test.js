// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  describeLine,
  describeRange,
  describeTide,
  formatDuration,
  formatHeight
} from '../../../../../examples/earth/tide-globe/src/readout.js';
import {sampleAtlas} from '../../../../../examples/earth/tide-globe/src/tide-atlas.js';
import {readAtlas} from './atlas-file.js';

/** The constituents of the test. */
const NAMES = ['M2'];
/** M2 alone with an amplitude of 2 m. */
const PARTS = Float32Array.from([2, 0]);
/** The time of the texts. */
const TIME = Date.UTC(2026, 11, 30, 12);

test('a height has a sign and a step that agrees with the accuracy of the data', () => {
  assert.equal(formatHeight(1.234), '+1.2 m');
  assert.equal(formatHeight(-0.26), '−0.3 m');
  assert.equal(formatHeight(0.04), '0.0 m');
  assert.equal(formatHeight(-0.04), '0.0 m');
});

test('a duration has hours and minutes in steps of 5 minutes', () => {
  assert.equal(formatDuration(0), '0 min');
  assert.equal(formatDuration(12 * 60000), '10 min');
  assert.equal(formatDuration(3 * 3600000 + 58 * 60000), '4 h');
  assert.equal(formatDuration(3 * 3600000 + 7 * 60000), '3 h 5 min');
});

test('describeTide gives the height now and the next turn', () => {
  const {value, detail} = describeTide(NAMES, PARTS, TIME);
  assert.match(value, /^[+−]?\d\.\d m$/);
  assert.match(detail, /^(High|Low) water in \d h( \d+ min)?$|^(High|Low) water in \d+ min$/);
  // After half a period of M2, the next turn is the other one.
  const later = describeTide(NAMES, PARTS, TIME + 6.21 * 3600000);
  assert.notEqual(later.detail.slice(0, 3), detail.slice(0, 3));
});

test('the change of the yearly corrections is not a low water', () => {
  const atlas = readAtlas();
  // The height in the Gulf of Tonkin goes up all the time, but it is 4 cm lower after the New Year.
  const parts = sampleAtlas(atlas, 108, 20);
  const {detail} = describeTide(atlas.names, parts, Date.UTC(2027, 0, 1, 0, 5));
  assert.equal(detail, 'High water in 2 h 35 min');
});

test('a place without data has its own text', () => {
  assert.deepEqual(describeTide(NAMES, null, TIME), {
    value: 'No data',
    detail: 'Sea without tidal constants'
  });
  assert.deepEqual(describeRange(NAMES, null, TIME), {
    value: 'No data',
    detail: 'Sea without tidal constants'
  });
});

test('describeRange gives the largest difference between high and low water', () => {
  const {value, detail} = describeRange(NAMES, PARTS, TIME);
  // The node factor of M2 changes the amplitude by less than 4 %.
  assert.match(value, /^(3\.9|4\.0|4\.1|4\.2) m$/);
  assert.match(detail, /high to low/i);
});

test('describeLine gives the next step or the length', () => {
  const [a, b] = [
    {longitude: 0, latitude: 0},
    {longitude: 1, latitude: 0}
  ];
  assert.match(describeLine([]), /start/);
  assert.match(describeLine([a]), /next/);
  assert.equal(describeLine([a, b]), 'Length: 111 km');
});

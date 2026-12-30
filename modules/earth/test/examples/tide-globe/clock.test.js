// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createTicker,
  formatDate,
  getMinutes,
  limitTime,
  setDate,
  setMinutes
} from '../../../../../examples/earth/tide-globe/src/clock.js';
import {describeTide} from '../../../../../examples/earth/tide-globe/src/readout.js';

/** A time in the afternoon. */
const TIME = Date.UTC(2026, 11, 30, 13, 45, 20);

test('the controls show the UTC date and the minutes of the day', () => {
  assert.equal(formatDate(TIME), '2026-12-30');
  assert.equal(getMinutes(TIME), 13 * 60 + 45);
});

test('a control changes only its part of the time', () => {
  assert.equal(setMinutes(TIME, 61), Date.UTC(2026, 11, 30, 1, 1));
  assert.equal(setDate(TIME, '1805-10-21'), Date.UTC(1805, 9, 21, 13, 45, 20));
  assert.equal(setDate(TIME, ''), TIME, 'an empty date has no effect');
});

test('a time stays in the years of the nodal corrections, also for the next high water', () => {
  assert.equal(limitTime(TIME), TIME);
  const first = limitTime(Date.UTC(1700, 0, 1));
  assert.equal(new Date(first).toISOString(), '1800-01-01T00:00:00.000Z');
  const last = limitTime(Date.UTC(2300, 0, 1));
  assert.equal(new Date(last).toISOString(), '2200-12-31T23:59:59.999Z');
  // The search for the next turn uses times before the first date and after the last date.
  for (const time of [first, last]) {
    const {detail} = describeTide(['M2'], Float32Array.from([1, 0]), time);
    assert.match(detail, /water in/);
  }
});

test('the ticker gives the duration of a frame, and a pause is not a part of it', () => {
  const getElapsed = createTicker();
  assert.equal(getElapsed(5000, true), 0, 'first frame');
  assert.equal(getElapsed(5016, true), 16);
  assert.equal(getElapsed(5050, true), 34);
  assert.equal(getElapsed(9050, true), 100, 'a very slow frame is a short step');
  assert.equal(getElapsed(9060, false), 0, 'pause');
  assert.equal(getElapsed(9999, true), 0, 'first frame after the pause');
  assert.equal(getElapsed(10009, true), 10);
});

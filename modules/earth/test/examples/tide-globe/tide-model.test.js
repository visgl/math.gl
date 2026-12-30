// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import assert from 'node:assert/strict';
import test from 'node:test';
import {JulianDate} from '@math.gl/earth/celestial';
import {getTidalNodeFactor, getTideHeight} from '@math.gl/earth/ocean';
import {
  findTurn,
  getFactors,
  getHeight,
  getLargestHeight
} from '../../../../../examples/earth/tide-globe/src/tide-model.js';
import {getAstronomicalSpeed, getConstituents} from './constituents.js';
import {near} from './near.js';

/** The constituents of the example. */
const NAMES = ['M2', 'S2', 'N2', 'K2', 'K1', 'O1', 'P1', 'Q1'];

/** Return cosine and sine parts from amplitudes, m, and phases, degrees. */
const getParts = pairs =>
  Float32Array.from(
    pairs.flatMap(([amplitude, phase]) => {
      const angle = (phase * Math.PI) / 180;
      return [amplitude * Math.cos(angle), amplitude * Math.sin(angle)];
    })
  );

/** M2 alone, with high water at the Greenwich phase of 90°. */
const ONE = getParts([[2, 90]]);
/** One hour, ms. */
const HOUR = 3600000;
/** One minute, ms. */
const MINUTE = 60000;
/** Return the tide height of the one constituent, m. */
const getLevel = time => getHeight(ONE, getFactors(['M2'], time));

test('the sum of the parts is the tide height of math.gl', () => {
  const parts = getParts(NAMES.map((_, i) => [3 / (i + 1), 47 * i]));
  const constituents = getConstituents(NAMES, parts);
  for (const text of [
    '1800-01-01T00:00:00Z',
    '1999-12-31T23:59:59Z',
    '2000-01-01T00:00:00Z',
    '2026-12-30T17:05:30Z',
    '2200-12-31T23:59:59Z'
  ]) {
    const time = Date.parse(text);
    const expected = getTideHeight(constituents, JulianDate.fromUnixMilliseconds(time, 0, 'UT1'));
    near(getHeight(parts, getFactors(NAMES, time)), expected, 1e-4, text);
  }
});

test('the factors with the corrections of one year have no jump at the New Year', () => {
  const start = Date.UTC(2027, 0, 1);
  const [before, after] = [start - 1, start].map(time => getFactors(NAMES, time, 2026));
  for (const [i, factor] of after.entries()) near(factor, before[i], 1e-5);
  // The default is the year of the time, as in the function getTideHeight.
  assert.deepEqual(getFactors(NAMES, start), getFactors(NAMES, start, 2027));
  assert.notDeepEqual(getFactors(NAMES, start), after);
});

test('the speed of each constituent agrees with the motion of the Moon and of the Sun', () => {
  const start = Date.UTC(2026, 0, 1);
  for (const name of NAMES) {
    // The angle after half a year shows a very small error of the speed.
    const [before, after] = [start, start + 4380 * HOUR].map(time => {
      const [cosine, sine] = getFactors([name], time);
      return Math.atan2(sine, cosine);
    });
    const error = after - before - (4380 * getAstronomicalSpeed(name) * Math.PI) / 180;
    near(Math.sin(error / 2), 0, 1e-5, name);
  }
});

test('a constituent without a speed is an error', () => {
  assert.throws(() => getFactors(['M2', 'X9'], 0), /X9/);
});

test('the largest height is the sum of all amplitudes with their node factors', () => {
  const time = Date.UTC(2026, 5, 1);
  const parts = getParts([
    [2, 40],
    [1, 300]
  ]);
  const largest = getLargestHeight(['M2', 'S2'], parts, time);
  const factor = getTidalNodeFactor('M2', 2026);
  assert.ok(factor < 0.98, 'this year is a good test');
  near(largest, 2 * factor + 1, 1e-6);
  for (let hour = 0; hour < 400; hour++) {
    const height = getHeight(parts, getFactors(['M2', 'S2'], time + hour * HOUR));
    assert.ok(Math.abs(height) <= largest + 1e-6);
  }
});

test('the next turn is the next high or low water', () => {
  const start = Date.UTC(2026, 11, 30, 12);
  const first = findTurn(getLevel, start);
  const second = findTurn(getLevel, first.time);
  assert.notEqual(first.isHigh, second.isHigh);
  // Half a period of M2 is 6 h 12.6 min.
  near((second.time - first.time) / HOUR, 6.2103, 0.02);
  for (const turn of [first, second]) {
    assert.ok(turn.time > start);
    near(Math.abs(getLevel(turn.time)), 2, 0.1);
    assert.equal(getLevel(turn.time) > 0, turn.isHigh);
  }
});

test('a high or low water in some minutes is the next turn', () => {
  const {time: turn, isHigh} = findTurn(getLevel, Date.UTC(2026, 11, 30, 12));
  for (let minutes = 1; minutes <= 25; minutes++) {
    const next = findTurn(getLevel, turn - minutes * MINUTE);
    near(next.time, turn, 10000, `${minutes} minutes before the turn`);
    assert.equal(next.isHigh, isHigh);
    const later = findTurn(getLevel, turn + minutes * MINUTE);
    assert.notEqual(later.isHigh, isHigh, `${minutes} minutes after the turn`);
  }
});

test('a sea without a tide has no turn', () => {
  assert.equal(
    findTurn(() => 0, 0),
    null
  );
});

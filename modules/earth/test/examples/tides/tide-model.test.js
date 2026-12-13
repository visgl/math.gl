// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {
  findTurningPoints,
  getLevelAboveNavd88,
  getLevelFraction,
  getStationCurve,
  getStationLevel,
  getStationRange
} from '../../../../../examples/earth/tides/src/tide-model.js';

/** The stations used by the tide example. */
const {stations} = JSON.parse(
  readFileSync(new URL('../../../../../examples/earth/tides/src/stations.json', import.meta.url))
);

/** San Francisco supplies the water level for the bay close-up. */
const sf = stations.find(station => station.id === '9414290');
assert.ok(sf, 'Missing San Francisco station 9414290');

test('stored constants reproduce NOAA predictions', () => {
  const largestErrors = new Map();
  for (const id of ['9410170', '9414290', '9447130']) {
    const station = stations.find(candidate => candidate.id === id);
    assert.ok(station, `Missing station ${id}`);
    const {predictions} = JSON.parse(
      readFileSync(new URL(`./fixtures/predictions-${id}.json`, import.meta.url))
    );
    assert.ok(predictions.length > 0, `No predictions for station ${id}`);

    let largestError = 0;
    for (const {t, v} of predictions) {
      const time = new Date(`${t.replace(' ', 'T')}Z`);
      const error = Math.abs(getStationLevel(station, time) - Number(v));
      largestError = Math.max(largestError, error);
    }
    largestErrors.set(id, largestError);
    // biome-ignore lint/suspicious/noConsole: Report the station's prediction error in test output.
    console.log(`${id} (${station.name}): largest error ${largestError.toFixed(6)} m`);
  }
  for (const [id, error] of largestErrors) {
    assert.ok(error <= 0.02, `${id}: largest error ${error} m exceeds 0.02 m`);
  }
});

test('the curve is continuous across New Year', () => {
  const curve = getStationCurve(sf, new Date('2026-12-31T00:00Z'), 72);
  assert.equal(curve.length, 433);
  for (let i = 1; i < curve.length; i++) {
    const change = Math.abs(curve[i].level - curve[i - 1].level);
    assert.ok(change < 0.15, `${curve[i].time.toISOString()}: level changed by ${change} m`);
  }
});

test('level fraction', () => {
  const station = {datums: {MLLW: 0, MSL: 1, MHHW: 2}};
  assert.equal(getLevelFraction(station, 0), -1);
  assert.equal(getLevelFraction(station, 1), 0);
  assert.equal(getLevelFraction(station, 2), 1);
});

test('turning points', () => {
  const minute = 60_000;
  const start = Date.UTC(2026, 11, 31);
  const periodMinutes = 12.42 * 60;
  const firstHighMinutes = 124.2;
  const curve = Array.from({length: 145}, (_, i) => ({
    time: new Date(start + i * 10 * minute),
    level: Math.cos((2 * Math.PI * (i * 10 - firstHighMinutes)) / periodMinutes)
  }));
  const points = findTurningPoints(curve);
  assert.deepEqual(
    points.map(point => point.type),
    ['high', 'low', 'high', 'low']
  );
  for (const [i, point] of points.entries()) {
    const expected = start + (firstHighMinutes + (i * periodMinutes) / 2) * minute;
    const error = Math.abs(point.time.getTime() - expected);
    assert.ok(error <= minute, `${point.type} at ${point.time.toISOString()} was ${error} ms off`);
  }
});

test('missing NAVD88 throws with the id', () => {
  assert.throws(
    () => getLevelAboveNavd88({...sf, datums: {...sf.datums, NAVD88: undefined}}, 1),
    /9414290/
  );
});

test('every stored station has the datums the map needs', () => {
  for (const station of stations) {
    for (const datum of ['MHHW', 'MSL', 'MLLW']) {
      assert.ok(Number.isFinite(station.datums[datum]), `${station.id}: invalid ${datum}`);
    }
    assert.ok(getStationRange(station) > 0, `${station.id}: non-positive tide range`);
    assert.ok(station.constituents.length >= 20, `${station.id}: fewer than 20 constituents`);
  }
});

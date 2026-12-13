// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {renderStationPanel} from '../../../../../examples/earth/tides/src/station-panel.js';
import {
  findTurningPoints,
  getStationCurve
} from '../../../../../examples/earth/tides/src/tide-model.js';

/** The stations displayed on the map. */
const {stations} = JSON.parse(
  readFileSync(new URL('../../../../../examples/earth/tides/src/stations.json', import.meta.url))
);

/** The San Francisco reference station. */
const station = stations.find(candidate => candidate.id === '9414290');
/** The start of a window that crosses New Year. */
const start = new Date('2026-12-31T00:00Z');

/** Format a prediction in the panel's display locale and requested time zone. */
function formatTime(time, timeZone) {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZoneName: 'short',
    timeZone
  }).format(time);
}

test('shows the station, curve, next waters in both time zones and datums above MLLW', () => {
  const element = {innerHTML: ''};
  renderStationPanel(element, station, start, start);
  const {innerHTML} = element;
  assert.match(innerHTML, /San Francisco/);
  assert.match(innerHTML, /9414290/);
  assert.match(innerHTML, /<svg/);
  assert.match(innerHTML, /data-role="current-time-marker"/);
  const points = findTurningPoints(getStationCurve(station, start));
  for (const type of ['high', 'low']) {
    const point = points.find(candidate => candidate.type === type);
    assert.match(innerHTML, new RegExp(`next ${type}`, 'i'));
    assert.ok(innerHTML.includes(formatTime(point.time, 'UTC')));
    assert.ok(innerHTML.includes(formatTime(point.time, station.timeZone)));
    assert.ok(innerHTML.includes(`${point.level.toFixed(2)} m above MLLW`));
  }
  for (const datum of ['MHHW', 'MHW', 'MSL', 'MLW', 'MLLW']) {
    const level = station.datums[datum] - station.datums.MLLW;
    assert.ok(innerHTML.includes(`${datum} ${level.toFixed(2)} m above MLLW`));
  }
});

test('shows the next high and low beyond the end of the chart', () => {
  const time = new Date('2027-01-02T00:00Z');
  const element = {innerHTML: ''};
  renderStationPanel(element, station, start, time);
  const points = findTurningPoints(getStationCurve(station, start, 72));
  for (const type of ['high', 'low']) {
    const point = points.find(candidate => candidate.type === type && candidate.time > time);
    assert.ok(element.innerHTML.includes(formatTime(point.time, 'UTC')));
  }
});

test('reuses forecast samples during playback and refreshes the forecast for a new start', () => {
  let predictions = 0;
  const observedStation = {
    ...station,
    get constituents() {
      predictions++;
      return station.constituents;
    }
  };
  const element = {innerHTML: ''};
  renderStationPanel(element, observedStation, start, start);
  const initialPredictions = predictions;
  const nextTime = new Date(start.getTime() + 600_000);
  renderStationPanel(element, observedStation, new Date(start), nextTime);
  assert.equal(predictions, initialPredictions + 1);
  renderStationPanel(element, observedStation, nextTime, nextTime);
  assert.equal(predictions, 2 * initialPredictions + 1);
});

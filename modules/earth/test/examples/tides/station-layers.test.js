// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {
  createStationLayers,
  getStationColor,
  getStationRadius
} from '../../../../../examples/earth/tides/src/station-layers.js';

/** The stations displayed on the map. */
const {stations} = JSON.parse(
  readFileSync(new URL('../../../../../examples/earth/tides/src/stations.json', import.meta.url))
);

test('station colors diverge from mean sea level and clamp at the endpoints', () => {
  const low = getStationColor(-1);
  const mean = getStationColor(0);
  const high = getStationColor(1);
  assert.notDeepEqual(low, mean);
  assert.notDeepEqual(mean, high);
  assert.notDeepEqual(low, high);
  assert.deepEqual(getStationColor(-5), low);
  assert.deepEqual(getStationColor(5), high);
});

test('station marker radius grows with the tidal range', () => {
  assert.ok(getStationRadius(4) > getStationRadius(2));
});

test('station markers and labels contain every station', () => {
  const layers = createStationLayers(stations, new Date('2026-12-31T00:00Z'), null);
  assert.deepEqual(
    layers.map(layer => [layer.id, layer.props.data.length]),
    [
      ['stations', stations.length],
      ['station-labels', stations.length]
    ]
  );
});

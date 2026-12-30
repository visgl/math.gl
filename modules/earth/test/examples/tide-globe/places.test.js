// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import assert from 'node:assert/strict';
import test from 'node:test';
import {PLACES} from '../../../../../examples/earth/tide-globe/src/places.js';
import {sampleAtlas} from '../../../../../examples/earth/tide-globe/src/tide-atlas.js';
import {getLargestHeight} from '../../../../../examples/earth/tide-globe/src/tide-model.js';
import {readAtlas} from './atlas-file.js';
import {getAstronomicalSpeed, getConstituents} from './constituents.js';
import {near} from './near.js';

/** Hours between two high waters of M2. */
const PERIOD = 360 / getAstronomicalSpeed('M2');
/** A time in the year of the comparison. */
const TIME = Date.UTC(2026, 11, 30);
/** The tidal constants of the example. */
const atlas = readAtlas();

/** Return the tide at each point of the line of a place. */
function getTides(id) {
  const {line} = PLACES.find(place => place.id === id);
  return line.map(([longitude, latitude]) => {
    const parts = sampleAtlas(atlas, longitude, latitude);
    const constituents = getConstituents(atlas.names, parts);
    /** Return the amplitude of a constituent, m. */
    const amplitude = name => constituents.find(constituent => constituent.name === name).amplitude;
    return {
      range: 2 * getLargestHeight(atlas.names, parts, TIME),
      // Hours from the transit of the mean moon at Greenwich to high water.
      highWater: constituents[0].phase / constituents[0].speed,
      daily: (amplitude('K1') + amplitude('O1')) / (amplitude('M2') + amplitude('S2'))
    };
  });
}

/** Return the time that the wave needs from the first point of a line to the last point, hours. */
function getDuration(tides) {
  return tides.slice(1).reduce((sum, {highWater}, i) => {
    const change = highWater - tides[i].highWater;
    return sum + change - PERIOD * Math.round(change / PERIOD);
  }, 0);
}

test('the colors have room for the largest range of each line', () => {
  for (const {id, line, limits} of PLACES) {
    if (!line) continue;
    const largest = Math.max(...getTides(id).map(({range}) => range));
    assert.ok(limits.range >= 0.9 * largest, `${id}: ${largest} m`);
    assert.ok(limits.height >= 0.35 * largest, `${id}: ${largest} m`);
    assert.ok(limits.range <= 1.6 * largest, `${id}: ${largest} m`);
  }
});

test('the range grows to the head of the Bay of Fundy and of the Bristol Channel', () => {
  const [fundy, bristol] = ['fundy', 'bristol'].map(getTides);
  near(fundy[0].range, 4, 0.5);
  near(fundy.at(-1).range, 15, 0.5);
  near(bristol[0].range, 5, 0.5);
  near(bristol.at(-1).range, 14, 0.5);
});

test('the wave needs more than 7 hours in the English Channel', () => {
  const duration = getDuration(getTides('channel'));
  assert.ok(duration > 7 && duration < 8, `${duration} h`);
});

test('the North Sea and the coast of Patagonia have two high waters at the same time', () => {
  // The line of the North Sea starts at the south end, where the wave ends.
  near(-getDuration(getTides('north-sea')), 13, 0.5);
  assert.ok(getDuration(getTides('patagonia')) > PERIOD);
});

test('the two ends have high water at different times', () => {
  near(Math.abs(getDuration(getTides('cook-strait'))), 5, 0.3);
  near(Math.abs(getDuration(getTides('california'))), 6, 0.5);
});

test('the Gulf of Tonkin has one high water each day', () => {
  // The tide is diurnal if this ratio is larger than 3.
  assert.ok(getTides('tonkin').at(-1).daily > 3);
  for (const {id, line} of PLACES) {
    if (line && id !== 'tonkin') assert.ok(getTides(id).at(-1).daily < 1, id);
  }
});

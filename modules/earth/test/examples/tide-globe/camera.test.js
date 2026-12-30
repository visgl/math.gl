// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import assert from 'node:assert/strict';
import test from 'node:test';
import {_GlobeViewport as GlobeViewport} from '@deck.gl/core';
import {
  createCamera,
  createLineView,
  moveCamera,
  resizeCamera
} from '../../../../../examples/earth/tide-globe/src/camera.js';
import {
  getDestination,
  normalizeLongitude
} from '../../../../../examples/earth/tide-globe/src/geodesy.js';
import {near} from './near.js';

/** Size of the window. */
const ELEMENT = {clientWidth: 1200, clientHeight: 800};

test('the circle of a view has the height of the window', () => {
  for (const latitude of [0, 45, -52]) {
    const view = {longitude: -66, latitude, radius: 200000};
    const camera = createCamera(view, ELEMENT);
    const viewport = new GlobeViewport({...camera, width: 1200, height: 800});
    const [, top] = viewport.project(Object.values(getDestination(view, 0, 200000)));
    const [, bottom] = viewport.project(Object.values(getDestination(view, Math.PI, 200000)));
    near(bottom - top, 800, 25, `latitude ${latitude}`);
  }
});

test('a view can have angles, and a view without angles looks down from the north', () => {
  const view = {longitude: 0, latitude: 0, radius: 200000};
  assert.equal(createCamera(view, ELEMENT).pitch, 0);
  const {pitch, bearing} = createCamera({...view, pitch: 55, bearing: -40}, ELEMENT);
  assert.deepEqual([pitch, bearing], [55, -40]);
});

test('moveCamera goes the short way around the Earth', () => {
  const next = createCamera({longitude: -170, latitude: 0, radius: 1e6}, ELEMENT);
  const {longitude} = moveCamera({longitude: 175}, next);
  assert.equal(longitude, 190);
  assert.equal(normalizeLongitude(longitude), -170);
});

test('the same part of the globe is visible in a window with another size', () => {
  const view = {longitude: -66, latitude: 40, radius: 200000};
  const small = {clientWidth: 300, clientHeight: 700};
  const hidden = {clientWidth: 0, clientHeight: 0};
  // The window can be hidden at the start, or for some time.
  for (const sizes of [
    [ELEMENT, small],
    [ELEMENT, hidden, small],
    [hidden, small],
    [hidden, hidden, small]
  ]) {
    let camera = createCamera(view, sizes[0]);
    for (const [i, next] of sizes.slice(1).entries()) camera = resizeCamera(camera, sizes[i], next);
    near(camera.zoom, createCamera(view, small).zoom, 1e-9, `${sizes.length} sizes`);
  }
});

test('the view of a line shows its start at the left and its end at the right', () => {
  for (const [start, end] of [
    [
      [-67, 43],
      [-64, 45.4]
    ],
    [
      [10, -20],
      [4, -23]
    ],
    [
      [179, 5],
      [-179, -5]
    ]
  ]) {
    const line = [start, end].map(([longitude, latitude]) => ({longitude, latitude}));
    const camera = createCamera(createLineView(line), ELEMENT);
    const viewport = new GlobeViewport({...camera, width: 1200, height: 800});
    const [left, right] = line.map(({longitude, latitude}) =>
      viewport.project([longitude, latitude])
    );
    assert.ok(left[0] > 30 && left[0] < 400, `left end at ${left[0]}`);
    assert.ok(right[0] < 1170 && right[0] > 800, `right end at ${right[0]}`);
    // The wall goes up from the line, so the line is below the middle of the window.
    assert.ok(left[1] > 400 && left[1] < 700, `left end at ${left[1]}`);
    assert.ok(right[1] > 400 && right[1] < 700, `right end at ${right[1]}`);
  }
});

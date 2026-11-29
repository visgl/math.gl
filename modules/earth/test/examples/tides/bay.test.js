// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import assert from 'node:assert/strict';
import test from 'node:test';
import {BitmapLayer} from '@deck.gl/layers';
import {classifyCell, isBayCloseUp} from '../../../../../examples/earth/tides/src/bay.js';
import {createReliefLayer} from '../../../../../examples/earth/tides/src/relief-layer.js';

test('the bay close-up requires zoom 10 and a center in the central bay', () => {
  const center = {longitude: -122.42, latitude: 37.82};
  assert.ok(isBayCloseUp({...center, zoom: 11}));
  assert.ok(isBayCloseUp({...center, zoom: 10}));
  assert.equal(isBayCloseUp({...center, zoom: 9}), false);
  assert.equal(isBayCloseUp({longitude: -122.25, latitude: 37.55, zoom: 11}), false);
  assert.equal(isBayCloseUp({longitude: -122.45, latitude: 38.04, zoom: 11}), false);
  assert.equal(isBayCloseUp({longitude: -122.05, latitude: 38.06, zoom: 11}), false);
});

test('water covers flats below the tide and exposes the rest of the intertidal band', () => {
  assert.equal(classifyCell(0.5, 1, 0, 1.8), 'wet');
  assert.equal(classifyCell(1.2, 1, 0, 1.8), 'intertidal');
  assert.equal(classifyCell(3, 1, 0, 1.8), 'dry');
  assert.equal(classifyCell(1, 1, 0, 1.8), 'intertidal');
  assert.equal(classifyCell(1.8, 1, 0, 1.8), 'intertidal');
  assert.equal(classifyCell(0, -1, 0, 1.8), 'intertidal');
  assert.equal(classifyCell(-0.5, -1, 0, 1.8), 'dry');
});

test('the relief bitmap samples Terrarium bytes without filtering or mipmaps', () => {
  const relief = createReliefLayer({id: 'relief', waterLevel: null});
  const bitmap = relief.renderSubLayers({
    id: 'relief-tile',
    data: {width: 256, height: 256},
    tile: {bbox: {west: -123, south: 37, east: -122, north: 38}}
  });
  assert.ok(bitmap instanceof BitmapLayer);
  const {minFilter, magFilter, mipmapFilter} = bitmap.props.textureParameters;
  assert.equal(minFilter, 'nearest');
  assert.equal(magFilter, 'nearest');
  assert.equal(mipmapFilter, 'none');
});

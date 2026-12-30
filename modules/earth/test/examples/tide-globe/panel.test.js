// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import assert from 'node:assert/strict';
import test from 'node:test';
import {FIRST_DATE, LAST_DATE} from '../../../../../examples/earth/tide-globe/src/clock.js';
import {createPanelHtml} from '../../../../../examples/earth/tide-globe/src/panel.js';
import {PLACES} from '../../../../../examples/earth/tide-globe/src/places.js';

const html = createPanelHtml('test');

test('the date control has the limits of the tide model', () => {
  assert.match(html, new RegExp(`min="${FIRST_DATE}" max="${LAST_DATE}"`));
});

test('the menu has all places', () => {
  for (const {id, name} of PLACES) {
    assert.ok(html.includes(`<option value="${id}">${name}</option>`), id);
  }
});

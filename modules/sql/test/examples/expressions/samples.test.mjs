// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import test from 'node:test';
import assert from 'node:assert/strict';
import {BASIC_MATH_FUNCTION_LIBRARY, compile} from '@math.gl/sql/expressions';
import {GEOSPATIAL_FUNCTION_LIBRARY} from '@math.gl/geospatial/expressions';
import {EXPRESSION_SAMPLES} from '../../../../../examples/sql/expressions/src/samples.ts';

test('The WGS84 sample accepts longitude and latitude in degrees', () => {
  const sample = EXPRESSION_SAMPLES.find(({id}) => id === 'wgs84-cartesian');
  const libraries = {math: BASIC_MATH_FUNCTION_LIBRARY, geospatial: GEOSPATIAL_FUNCTION_LIBRARY};
  const toCartesian = compile(sample.expression, {
    libraries: sample.libraries.map(id => libraries[id])
  });

  const east = toCartesian({longitude: 90, latitude: 0, height: 30});
  const north = toCartesian({longitude: 0, latitude: 90, height: 0});
  assert.ok(Math.abs(east[1] - 6378167) < 1e-6);
  assert.ok(Math.abs(north[2] - 6356752.314245) < 1e-6);
});

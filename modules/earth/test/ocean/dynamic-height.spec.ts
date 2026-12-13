// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import {expect, test} from 'vitest';
import {getDynamicHeightAnomaly} from '@math.gl/earth/ocean';
import reference from './data/seawater-reference.json';

// Controls: GSW-C 3.06.16. The "check" rows are `geo_strf_dyn_height` in `gsw_check_data.h`;
// the "gsw-c" rows are outputs of `gsw_geo_strf_dyn_height` from the native generator.
// See `seawater.spec.ts` for the provenance.

/** One stored dynamic height control. */
type DynamicHeightRow = {
  /** Cast index in `gsw_check_data.h`, or a name for a synthetic cast. */
  cast: number | string;
  /** Reference pressure, dbar. */
  referencePressure: number;
  /** Sea pressure of each level, dbar. */
  p: number[];
  /** Absolute Salinity of each level, g/kg. */
  sa: number[];
  /** Conservative Temperature of each level, °C. */
  ct: number[];
  /** GSW-C dynamic height anomaly of each level, m²/s². */
  value: number[];
  /** Origin of the row. */
  source: string;
};

const rows: DynamicHeightRow[] = reference.dynamicHeight;
const tolerance = reference.tolerances.geo_strf_dyn_height;

/** Returns the largest absolute difference between two lists. */
function maxError(actual: ArrayLike<number>, expected: number[]): number {
  let error = 0;
  for (let index = 0; index < expected.length; index++) {
    error = Math.max(error, Math.abs(actual[index] - expected[index]));
  }
  return error;
}

test('ocean#getDynamicHeightAnomaly matches gsw_geo_strf_dyn_height on every stored control', () => {
  expect(rows).toHaveLength(12);
  for (const row of rows) {
    const result = getDynamicHeightAnomaly(row.sa, row.ct, row.p, row.referencePressure);
    expect(result).toBeInstanceOf(Float64Array);
    expect(result).toHaveLength(row.p.length);
    expect(
      maxError(result, row.value),
      `cast ${row.cast}, reference pressure ${row.referencePressure}`
    ).toBeLessThanOrEqual(tolerance);
  }
});

test('ocean#getDynamicHeightAnomaly is 0 exactly at a level equal to the reference pressure', () => {
  const row = rows.find(r => r.cast === 0 && r.source === 'check') as DynamicHeightRow;
  for (const index of [0, 10, row.p.length - 1]) {
    const result = getDynamicHeightAnomaly(row.sa, row.ct, row.p, row.p[index]);
    expect(result[index]).toBe(0);
  }
});

test('ocean#getDynamicHeightAnomaly rejects a reference pressure outside the cast', () => {
  const sa = [35, 35, 35];
  const ct = [10, 8, 6];
  const p = [10, 100, 200];
  expect(() => getDynamicHeightAnomaly(sa, ct, p, 5)).toThrow(RangeError);
  expect(() => getDynamicHeightAnomaly(sa, ct, p, 5)).toThrow(/10.*200/);
  expect(() => getDynamicHeightAnomaly(sa, ct, p, 201)).toThrow(/10.*200/);
  expect(() => getDynamicHeightAnomaly(sa, ct, p, Number.NaN)).toThrow(RangeError);
});

test('ocean#getDynamicHeightAnomaly names the index of a level outside the funnel', () => {
  expect(() => getDynamicHeightAnomaly([35, 35, 50], [10, 8, 6], [0, 100, 200], 0)).toThrow(
    /index 2/
  );
});

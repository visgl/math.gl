// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors

import {expect, test} from 'vitest';
import {JulianDate, getSolarObserver} from '../../src/celestial';

/** 1 au, metres. */
const AU = 149_597_870_700;
/** TT − UTC for 2017 to 2026: 37 leap seconds + 32.184 s. */
const TT_MINUS_UTC = 69.184;

/**
 * Returns the TT `JulianDate` of a UTC time.
 * @param utc - An ISO 8601 UTC time.
 * @returns The date in the TT scale.
 */
function fromUtc(utc: string): JulianDate {
  return JulianDate.fromUnixMilliseconds(Date.parse(utc), TT_MINUS_UTC, 'TT');
}

/**
 * Returns the TT `JulianDate` at the midpoint of two UTC times.
 * @param start - An ISO 8601 UTC time.
 * @param end - An ISO 8601 UTC time.
 * @returns The date in the TT scale.
 */
function midpoint(start: string, end: string): JulianDate {
  return JulianDate.fromUnixMilliseconds(
    (Date.parse(start) + Date.parse(end)) / 2,
    TT_MINUS_UTC,
    'TT'
  );
}

/** Days between two TT dates. */
function daysBetween(a: JulianDate, b: JulianDate): number {
  return a.secondsDifference(b) / 86400;
}

/** One sample of the 2026 scan: the TT date, B0 and P in degrees, and the distance in metres. */
type Sample = {tt: JulianDate; b0: number; p: number; distance: number};

/** 2026 at 6-hour steps. */
const YEAR: Sample[] = (() => {
  const start = fromUtc('2026-01-01T00:00:00Z');
  const samples: Sample[] = [];
  for (let step = 0; step < 365 * 4; step++) {
    const tt = start.addSeconds(step * 6 * 3600);
    const ephemeris = getSolarObserver(tt);
    samples.push({
      tt,
      b0: ephemeris.latitude,
      p: ephemeris.positionAngle,
      distance: ephemeris.distance
    });
  }
  return samples;
})();

/** The sample with the largest value of a field. */
function maximum(field: 'b0' | 'p'): Sample {
  return YEAR.reduce((best, sample) => (sample[field] > best[field] ? sample : best));
}
/** The sample with the smallest value of a field. */
function minimum(field: 'b0' | 'p'): Sample {
  return YEAR.reduce((best, sample) => (sample[field] < best[field] ? sample : best));
}
/** The dates where a field changes sign. */
function zeroCrossings(field: 'b0' | 'p'): JulianDate[] {
  const crossings: JulianDate[] = [];
  for (let i = 1; i < YEAR.length; i++) {
    if (Math.sign(YEAR[i - 1][field]) !== Math.sign(YEAR[i][field])) {
      crossings.push(YEAR[i].tt);
    }
  }
  return crossings;
}
/** Expects one crossing within `days` of a UTC date. */
function expectCrossingNear(crossings: JulianDate[], utc: string, days: number): void {
  const date = fromUtc(utc);
  const near = crossings.filter(crossing => Math.abs(daysBetween(crossing, date)) <= days);
  expect(near.length, `crossing near ${utc}`).toBe(1);
}

test('B0 extremes and zero crossings in 2026', () => {
  const max = maximum('b0');
  expect(max.b0).toBeGreaterThan(7.2);
  expect(max.b0).toBeLessThan(7.3);
  expect(Math.abs(daysBetween(max.tt, fromUtc('2026-09-08T00:00:00Z')))).toBeLessThanOrEqual(3);
  const min = minimum('b0');
  expect(min.b0).toBeGreaterThan(-7.3);
  expect(min.b0).toBeLessThan(-7.2);
  expect(Math.abs(daysBetween(min.tt, fromUtc('2026-03-06T00:00:00Z')))).toBeLessThanOrEqual(3);
  const crossings = zeroCrossings('b0');
  expect(crossings.length).toBe(2);
  expectCrossingNear(crossings, '2026-06-06T00:00:00Z', 2);
  expectCrossingNear(crossings, '2026-12-08T00:00:00Z', 2);
});

test('P extremes and zero crossings in 2026', () => {
  const max = maximum('p');
  expect(max.p).toBeGreaterThan(26.2);
  expect(max.p).toBeLessThan(26.4);
  expect(Math.abs(daysBetween(max.tt, fromUtc('2026-10-11T00:00:00Z')))).toBeLessThanOrEqual(3);
  const min = minimum('p');
  expect(min.p).toBeGreaterThan(-26.4);
  expect(min.p).toBeLessThan(-26.2);
  expect(Math.abs(daysBetween(min.tt, fromUtc('2026-04-07T00:00:00Z')))).toBeLessThanOrEqual(3);
  const crossings = zeroCrossings('p');
  expect(crossings.length).toBe(2);
  expectCrossingNear(crossings, '2026-01-05T00:00:00Z', 2);
  expectCrossingNear(crossings, '2026-07-07T00:00:00Z', 2);
});

test('distance over 2026 and Stonyhurst longitude', () => {
  for (const sample of YEAR) {
    expect(sample.distance / AU).toBeGreaterThan(0.9832);
    expect(sample.distance / AU).toBeLessThan(1.0168);
  }
  expect(getSolarObserver(fromUtc('2026-05-01T00:00:00Z')).longitude).toBe(0);
});

/**
 * NOAA GOES-19 SUVI L2 headers (HDU 1). The observer is GOES, so the tolerances include the
 * parallax: GOES is up to 4.2e7 m from the geocentre. The time is the midpoint of DATE-OBS and
 * DATE-END.
 */
const SUVI_HEADERS = [
  // suvi-l2-ci195/2025/06/15/dn_suvi-l2-ci195_g19_s20250615T000000Z_e20250615T000400Z_v1-0-2.fits
  {
    dateObs: '2025-06-15T00:00:06.966Z',
    dateEnd: '2025-06-15T00:03:27.017Z',
    solarB0: 1.012002,
    dsunObs: 151952809787.764
  },
  // suvi-l2-ci195/2025/09/08/dn_suvi-l2-ci195_g19_s20250908T000000Z_e20250908T000400Z_v1-0-2.fits
  {
    dateObs: '2025-09-08T00:00:32.933Z',
    dateEnd: '2025-09-08T00:03:52.969Z',
    solarB0: 7.256066,
    dsunObs: 150733050340.997
  },
  // suvi-l2-ci195/2025/12/08/dn_suvi-l2-ci195_g19_s20251208T000000Z_e20251208T000400Z_v1-0-2.fits
  {
    dateObs: '2025-12-08T00:00:17.610Z',
    dateEnd: '2025-12-08T00:03:17.641Z',
    solarB0: -0.0004706,
    dsunObs: 147380694759.494
  },
  // suvi-l2-ci195/2026/03/06/dn_suvi-l2-ci195_g19_s20260306T000000Z_e20260306T000400Z_v1-0-2.fits
  {
    dateObs: '2026-03-06T00:00:17.981Z',
    dateEnd: '2026-03-06T00:03:18.015Z',
    solarB0: -7.2559042,
    dsunObs: 148402285795.019
  },
  // suvi-l2-ci195/2026/06/06/dn_suvi-l2-ci195_g19_s20260606T000000Z_e20260606T000400Z_v1-0-2.fits
  {
    dateObs: '2026-06-06T00:00:40.269Z',
    dateEnd: '2026-06-06T00:03:50.262Z',
    solarB0: -0.1025213,
    dsunObs: 151796224721.836
  },
  // suvi-l2-ci195/2026/09/08/dn_suvi-l2-ci195_g19_s20260908T000000Z_e20260908T000400Z_v1-0-2.fits
  {
    dateObs: '2026-09-08T00:00:00.247Z',
    dateEnd: '2026-09-08T00:03:50.228Z',
    solarB0: 7.2557068,
    dsunObs: 150750537420.627
  },
  // suvi-l2-ci304 file of 2026-11-28 (DATE-OBS 2026-11-28T23:56:32.011, DATE-END 2026-11-28T23:58:12.015)
  {
    dateObs: '2026-11-28T23:56:32.011Z',
    dateEnd: '2026-11-28T23:58:12.015Z',
    solarB0: 1.1804411,
    dsunObs: 147591230676.813
  }
];

test('agrees with GOES-19 SUVI L2 headers', () => {
  for (const header of SUVI_HEADERS) {
    const ephemeris = getSolarObserver(midpoint(header.dateObs, header.dateEnd));
    expect(Math.abs(ephemeris.latitude - header.solarB0), header.dateObs).toBeLessThan(0.02);
    expect(Math.abs(ephemeris.distance - header.dsunObs), header.dateObs).toBeLessThan(5e7);
  }
});

test('Carrington longitude and rotation number', () => {
  const start = fromUtc('2026-01-01T00:00:00Z');
  for (let day = 0; day < 30; day++) {
    const a = getSolarObserver(start.addSeconds(day * 86400));
    const b = getSolarObserver(start.addSeconds((day + 1) * 86400));
    const drop = (((a.carringtonLongitude - b.carringtonLongitude) % 360) + 360) % 360;
    expect(drop).toBeGreaterThan(13.1);
    expect(drop).toBeLessThan(13.3);
    for (const ephemeris of [a, b]) {
      expect(ephemeris.carringtonLongitude).toBeGreaterThanOrEqual(0);
      expect(ephemeris.carringtonLongitude).toBeLessThan(360);
      const fraction = ephemeris.carringtonRotation - Math.floor(ephemeris.carringtonRotation);
      const expected = ((360 - ephemeris.carringtonLongitude) / 360) % 1;
      expect(Math.abs(fraction - expected)).toBeLessThan(1e-9);
    }
  }
});

test('Carrington rotation number steps by 1 when L0 wraps', () => {
  // Find a wrap of L0 from near 0 to near 360 at 1-hour steps.
  const start = fromUtc('2026-01-01T00:00:00Z');
  let previous = getSolarObserver(start);
  let wraps = 0;
  for (let hour = 1; hour < 24 * 60; hour++) {
    const next = getSolarObserver(start.addSeconds(hour * 3600));
    if (next.carringtonLongitude > previous.carringtonLongitude) {
      wraps++;
      expect(previous.carringtonLongitude).toBeLessThan(1);
      expect(next.carringtonLongitude).toBeGreaterThan(359);
      expect(Math.floor(next.carringtonRotation)).toBe(Math.floor(previous.carringtonRotation) + 1);
    } else {
      expect(Math.floor(next.carringtonRotation)).toBe(Math.floor(previous.carringtonRotation));
    }
    expect(next.carringtonRotation).toBeGreaterThan(previous.carringtonRotation);
    previous = next;
  }
  expect(wraps).toBe(2);
  // The usual approximation 1690 + (jdTT − 2444235.34) / 27.2753 picks the rotation number.
  const tt = fromUtc('2026-01-01T00:00:00Z');
  const jd = tt.dayNumber + tt.secondsOfDay / 86400;
  const approximation = 1690 + (jd - 2444235.34) / 27.2753;
  expect(Math.abs(getSolarObserver(tt).carringtonRotation - approximation)).toBeLessThan(0.05);
});

test('time scale and supported range (Review Focus 5)', () => {
  const tt = fromUtc('2026-05-01T00:00:00Z');
  expect(() => getSolarObserver(new JulianDate(tt.dayNumber, tt.secondsOfDay, 'UT1'))).toThrow(
    RangeError
  );
  expect(() => getSolarObserver(new JulianDate(tt.dayNumber, tt.secondsOfDay, 'TAI'))).toThrow(
    RangeError
  );
  // The supported range: 1900-01-02T12:00 TT to 2100-01-01T12:00 TT.
  const first = new JulianDate(2415022, 0, 'TT');
  const last = new JulianDate(2488070, 0, 'TT');
  expect(getSolarObserver(first).distance / AU).toBeGreaterThan(0.98);
  expect(getSolarObserver(last).distance / AU).toBeGreaterThan(0.98);
  expect(() => getSolarObserver(first.addSeconds(-1))).toThrow(RangeError);
  expect(() => getSolarObserver(last.addSeconds(1))).toThrow(RangeError);
  // Outside the range of getApproximatePlanetPosition (3000 BC to 3000 AD).
  expect(() => getSolarObserver(new JulianDate(2816788, 0, 'TT'))).toThrow(RangeError);
  expect(() => getSolarObserver(new JulianDate(625000, 0, 'TT'))).toThrow(RangeError);
});

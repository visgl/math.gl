// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
// Builds stations.json from public-domain NOAA CO-OPS station metadata, harmonics and datums.
// https://api.tidesandcurrents.noaa.gov/mdapi/prod/webapi/stations/<id>.json
// https://api.tidesandcurrents.noaa.gov/mdapi/prod/webapi/stations/<id>/harcon.json?units=metric
// https://api.tidesandcurrents.noaa.gov/mdapi/prod/webapi/stations/<id>/datums.json?units=metric

import {mkdir, writeFile} from 'node:fs/promises';
import {setTimeout as delay} from 'node:timers/promises';
import {JulianDate} from '@math.gl/earth/celestial';
import {getTideHeight} from '@math.gl/earth/ocean';

/** NOAA harmonic reference stations, counting Seattle, Port Townsend and Neah Bay in the Salish Sea. */
const STATION_IDS = [
  '9410170', // San Diego, CA
  '9410230', // La Jolla, CA
  '9410660', // Los Angeles, CA
  '9410840', // Santa Monica, CA
  '9411340', // Santa Barbara, CA
  '9412110', // Port San Luis, CA
  '9413450', // Monterey, CA
  '9414750', // Alameda, CA
  '9414290', // San Francisco, CA
  '9415020', // Point Reyes, CA
  '9416841', // Arena Cove, CA
  '9418767', // North Spit, Humboldt Bay, CA
  '9419750', // Crescent City, CA
  '9431647', // Port Orford, OR
  '9432780', // Charleston, OR
  '9435380', // South Beach, OR
  '9437540', // Garibaldi, OR
  '9439040', // Astoria, OR
  '9440910', // Toke Point, WA
  '9441102', // Westport, WA
  '9447130', // Seattle, WA
  '9442396', // La Push, WA
  '9444900', // Port Townsend, WA
  '9443090', // Neah Bay, WA
  '9450460', // Ketchikan, AK
  '9451054', // Port Alexander, AK
  '9451600', // Sitka, AK
  '9452634', // Elfin Cove, AK
  '9452210', // Juneau, AK
  '9452400' // Skagway, AK
];

/** Base URL of the NOAA CO-OPS station metadata API. */
const STATION_URL = 'https://api.tidesandcurrents.noaa.gov/mdapi/prod/webapi/stations';

/** Datum names required at every station. */
const REQUIRED_DATUMS = ['MHHW', 'MHW', 'MSL', 'MLW', 'MLLW'];

/** A fixed UT1 instant within the tide model's supported range for checking constituent names. */
const VALIDATION_DATE = JulianDate.fromUnixMilliseconds(Date.UTC(2026, 0, 1), 0, 'UT1');

/** Constituent names already accepted by the tide model during this download. */
const checkedNames = new Set();

/** Fetch a NOAA JSON response, retrying failures up to three times. */
async function fetchJson(url) {
  for (let retries = 0; ; retries++) {
    try {
      const response = await fetch(url, {headers: {'User-Agent': 'math.gl-tides-example'}});
      if (!response.ok) {
        await response.body?.cancel();
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      if (data.error || data.errorMsg) {
        throw new Error(data.error?.message ?? data.errorMsg ?? data.error);
      }
      return data;
    } catch (error) {
      if (retries === 3) {
        throw new Error(`${url}: ${error.message}`, {cause: error});
      }
      await delay(500);
    }
  }
}

/** Keep the required tidal datums and NAVD88 where NOAA publishes it. */
function getDatums(id, entries) {
  const values = new Map();
  for (const {name, value} of entries) {
    values.set(name, value);
  }

  const datums = {};
  for (const name of REQUIRED_DATUMS) {
    const value = values.get(name);
    if (!Number.isFinite(value)) {
      throw new Error(`${id}: missing ${name}`);
    }
    datums[name] = value;
  }

  const navd88 = values.get('NAVD88');
  if (Number.isFinite(navd88)) {
    datums.NAVD88 = navd88;
  } else if (id === '9414290') {
    throw new Error(`${id}: missing NAVD88`);
  }
  return datums;
}

/** Read one station and check its harmonic constants and required datums. */
async function fetchStation(id) {
  const url = `${STATION_URL}/${id}`;
  const metadata = await fetchJson(`${url}.json`);
  const station = metadata.stations?.[0];
  if (!station) {
    throw new Error(`${id}: missing station metadata`);
  }

  const {HarmonicConstituents: harmonics} = await fetchJson(`${url}/harcon.json?units=metric`);
  if (!Array.isArray(harmonics) || harmonics.length === 0) {
    throw new Error(`${id}: missing harmonic constituents`);
  }

  const constituents = [];
  for (const {name, amplitude, phase_GMT: phase, speed} of harmonics) {
    const constituent = {name, amplitude, phase, speed};
    if (!checkedNames.has(name)) {
      try {
        getTideHeight([constituent], VALIDATION_DATE);
      } catch (error) {
        throw new Error(`${id}: ${error.message}`, {cause: error});
      }
      checkedNames.add(name);
    }
    constituents.push(constituent);
  }

  const {datums} = await fetchJson(`${url}/datums.json?units=metric`);
  return {
    id,
    name: station.name,
    longitude: station.lng,
    latitude: station.lat,
    timeZone: station.state === 'AK' ? 'America/Anchorage' : 'America/Los_Angeles',
    constituents,
    datums: getDatums(id, datums ?? [])
  };
}

/** Order stations from south to north. */
function compareLatitude(a, b) {
  return a.latitude - b.latitude;
}

/** Station records held until every download and validation succeeds. */
const stations = [];
for (const id of STATION_IDS) {
  stations.push(await fetchStation(id));
}

/** Source URL templates and UTC retrieval date stored with the station records. */
const source = {
  harcon: `${STATION_URL}/<id>/harcon.json?units=metric`,
  datums: `${STATION_URL}/<id>/datums.json?units=metric`,
  retrieved: new Date().toISOString().slice(0, 10)
};
/** Directory for the example's bundled station data. */
const outputDir = new URL('../src/', import.meta.url);
await mkdir(outputDir, {recursive: true});
await writeFile(
  new URL('stations.json', outputDir),
  `${JSON.stringify({source, stations: stations.sort(compareLatitude)}, null, 2)}\n`
);

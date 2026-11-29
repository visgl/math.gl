// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
// Writes fixtures of public-domain NOAA CO-OPS six-minute MLLW predictions across New Year.
// https://api.tidesandcurrents.noaa.gov/api/prod/datagetter (product=predictions)

import {mkdir, writeFile} from 'node:fs/promises';
import {setTimeout as delay} from 'node:timers/promises';

/** NOAA stations used to compare the tide model with published predictions. */
const STATION_IDS = ['9410170', '9414290', '9447130'];

/** NOAA CO-OPS data API endpoint. */
const DATA_URL = 'https://api.tidesandcurrents.noaa.gov/api/prod/datagetter';

/** Fetch the predictions for a station, retrying failures up to three times. */
async function fetchPredictions(url) {
  for (let retries = 0; ; retries++) {
    try {
      const response = await fetch(url, {headers: {'User-Agent': 'math.gl-tides-example'}});
      if (!response.ok) {
        await response.body?.cancel();
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      if (data.error) {
        throw new Error(data.error.message ?? data.error);
      }
      if (!Array.isArray(data.predictions) || data.predictions.length === 0) {
        throw new Error('missing predictions');
      }
      return data.predictions;
    } catch (error) {
      if (retries === 3) {
        throw new Error(`${url}: ${error.message}`, {cause: error});
      }
      await delay(500);
    }
  }
}

/** Directory for the tide model's test fixtures. */
const outputDir = new URL('../fixtures/', import.meta.url);
await mkdir(outputDir, {recursive: true});

for (const id of STATION_IDS) {
  const params = new URLSearchParams({
    product: 'predictions',
    datum: 'MLLW',
    station: id,
    begin_date: '20261230',
    end_date: '20270102',
    time_zone: 'gmt',
    units: 'metric',
    interval: '6',
    format: 'json'
  });
  const source = `${DATA_URL}?${params}`;
  const predictions = await fetchPredictions(source);
  const retrieved = new Date().toISOString().slice(0, 10);
  await writeFile(
    new URL(`predictions-${id}.json`, outputDir),
    `${JSON.stringify({source, retrieved, predictions}, null, 2)}\n`
  );
}

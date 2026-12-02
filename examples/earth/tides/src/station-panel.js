// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import {findTurningPoints, getStationCurve, getStationLevel} from './tide-model.js';
import {FORECAST_HOURS, STEP_MINUTES, WINDOW_HOURS} from './time-control.js';

/** @typedef {import('./tide-model.js').Station} Station */
/** @typedef {{time: Date, level: number}} WaterLevel */

/** Chart size and margins in SVG units. */
const WIDTH = 260,
  HEIGHT = 126,
  LEFT = 26,
  RIGHT = 10,
  TOP = 20,
  BOTTOM = 20;

/** Latest forecast for each station, keyed by station identity and UTC start time. */
const forecasts = new WeakMap();
/** Milliseconds in one hour. */
const HOUR_MS = 3_600_000;
/** Datums in display order from high water to low water. */
const DATUMS = /** @type {const} */ (['MHHW', 'MHW', 'MSL', 'MLW', 'MLLW']);

/** Escape a station name or ID for use as HTML text. */
function escapeText(text) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

/** Format a water level or datum relative to mean lower low water. */
function formatHeight(level) {
  return `${level.toFixed(2)} m above MLLW`;
}

/** Format a date and time with the abbreviation in effect at the station or in UTC. */
function createTimeFormat(timeZone) {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZoneName: 'short',
    timeZone
  });
}

/** Build a 48-hour chart with height on the vertical axis and time on the horizontal axis.
 * @param {WaterLevel[]} curve - Samples within the displayed window.
 * @param {WaterLevel} current - Water level at the selected time.
 */
function createChart(curve, current) {
  const levels = curve.map(sample => sample.level);
  const low = Math.floor(Math.min(current.level, ...levels));
  const high = Math.max(low + 1, Math.ceil(Math.max(current.level, ...levels)));
  const start = curve[0].time.getTime();
  const plotRight = WIDTH - RIGHT;
  const plotBottom = HEIGHT - BOTTOM;

  /** Map a prediction time to the horizontal axis. */
  const x = time =>
    LEFT + ((time.getTime() - start) / (WINDOW_HOURS * HOUR_MS)) * (plotRight - LEFT);
  /** Map a level above MLLW to the vertical axis. */
  const y = level => TOP + ((high - level) / (high - low)) * (plotBottom - TOP);

  const points = curve.map(({time, level}) => `${x(time).toFixed(1)},${y(level).toFixed(1)}`);
  const cursorX = x(current.time).toFixed(1);
  return `<svg data-role="station-curve" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="100%" role="img"
    aria-label="48-hour tide curve in m above MLLW. The marker shows the selected time.">
    <line class="axis" x1="${LEFT}" y1="${TOP}" x2="${LEFT}" y2="${plotBottom}"/>
    <line class="axis" x1="${LEFT}" y1="${plotBottom}" x2="${plotRight}" y2="${plotBottom}"/>
    <text x="${LEFT}" y="11">m above MLLW</text>
    <text x="${LEFT - 4}" y="${TOP + 4}" text-anchor="end">${high}</text>
    <text x="${LEFT - 4}" y="${plotBottom + 4}" text-anchor="end">${low}</text>
    <text x="${LEFT}" y="${HEIGHT - 4}">0 h</text>
    <text x="${(LEFT + plotRight) / 2}" y="${HEIGHT - 4}" text-anchor="middle">24 h</text>
    <text x="${plotRight}" y="${HEIGHT - 4}" text-anchor="end">48 h</text>
    <polyline class="curve" points="${points.join(' ')}"/>
    <line class="current-time" x1="${cursorX}" y1="${TOP}" x2="${cursorX}" y2="${plotBottom}"/>
    <circle data-role="current-time-marker" class="current-time" cx="${cursorX}" cy="${y(current.level).toFixed(1)}" r="3"/>
  </svg>`;
}

/** Returns the station's chart samples and turning points for the requested window. */
function getStationForecast(station, start) {
  const startTime = start.getTime();
  const cached = forecasts.get(station);
  if (cached?.startTime === startTime) return cached;
  const forecast = getStationCurve(station, start, FORECAST_HOURS, STEP_MINUTES);
  const end = startTime + WINDOW_HOURS * HOUR_MS;
  const curve = forecast.filter(sample => sample.time.getTime() <= end);
  // An extremum just after the start can need the sample immediately before it.
  const previous = new Date(startTime - STEP_MINUTES * 60_000);
  const points = findTurningPoints([
    {time: previous, level: getStationLevel(station, previous)},
    ...forecast
  ]);
  const result = {startTime, curve, points};
  forecasts.set(station, result);
  return result;
}

/**
 * Replace the panel contents with a station's 48-hour chart, water levels and datums.
 * @param {HTMLElement} element - Host for the station details.
 * @param {Station} station - Station whose harmonic constants and datums drive the display.
 * @param {Date} start - Start of the displayed 48-hour window.
 * @param {Date} time - Selected time within the window.
 */
export function renderStationPanel(element, station, start, time) {
  const {curve, points} = getStationForecast(station, start);
  const nextHigh = points.find(point => point.type === 'high' && point.time > time);
  const nextLow = points.find(point => point.type === 'low' && point.time > time);
  const current = {time, level: getStationLevel(station, time)};
  const utc = createTimeFormat('UTC');
  const local = createTimeFormat(station.timeZone);

  /** Render a water level with the same instant shown in UTC and station time.
   * @param {WaterLevel | undefined} water
   */
  function describeWater(water) {
    if (!water) return 'Unavailable in the forecast window';
    const datetime = water.time.toISOString();
    return `${formatHeight(water.level)}<br>
      <time datetime="${datetime}">${utc.format(water.time)}</time><br>
      <time datetime="${datetime}">${local.format(water.time)}</time>`;
  }

  const datums = DATUMS.map(
    datum => `<li>${datum} ${formatHeight(station.datums[datum] - station.datums.MLLW)}</li>`
  ).join('');

  element.innerHTML = `
    <h2>${escapeText(station.name)} · ${escapeText(station.id)}</h2>
    ${createChart(curve, current)}
    <p><strong>Current</strong> · ${describeWater(current)}</p>
    <p data-role="next-high"><strong>Next high</strong> · ${describeWater(nextHigh)}</p>
    <p data-role="next-low"><strong>Next low</strong> · ${describeWater(nextLow)}</p>
    <strong>Tidal datums</strong>
    <ul class="tides-datums">${datums}</ul>`;
}

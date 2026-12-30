// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import {FIRST_DATE, LAST_DATE} from './clock.js';
import {PLACES} from './places.js';

/** Speeds of the animation: hours of the tide in one second. */
export const SPEEDS = [
  {value: 0.25, text: '15 min/s'},
  {value: 1, text: '1 h/s'},
  {value: 3, text: '3 h/s'},
  {value: 24, text: '1 day/s'}
];

/** Create the options of a menu. */
const createOptions = items =>
  items.map(({value, text}) => `<option value="${value}">${text}</option>`).join('');

/**
 * Create the HTML of the globe and its panel.
 * @param {string} id - Name for the view buttons, unique in the page.
 */
export function createPanelHtml(id) {
  return `
  <canvas data-role="globe" aria-label="Globe with the tide of the sea"></canvas>
  <div class="tide-globe-readout" data-role="readout" aria-hidden="true" hidden>
    <strong></strong><span></span></div>
  <aside>
    <div class="tide-globe-views" role="radiogroup" aria-label="View">
      ${[
        ['height', 'Height'],
        ['range', 'Range']
      ]
        .map(
          ([value, text]) =>
            `<label><input type="radio" name="${id}-view" value="${value}"><span>${text}</span></label>`
        )
        .join('')}
    </div>
    <p data-role="description"></p>
    <label><span>Place</span>
      <select data-role="place">
        ${createOptions(PLACES.map(place => ({value: place.id, text: place.name})))}
      </select></label>
    <p data-role="note"></p>
    <div class="tide-globe-row">
      <button type="button" data-role="new-line">New cut</button>
      <output data-role="line-text"></output>
    </div>
    <label><span>Date</span>
      <input type="date" data-role="date" min="${FIRST_DATE}" max="${LAST_DATE}" required></label>
    <div class="tide-globe-row">
      <button type="button" data-role="play">Pause</button>
      <input type="range" data-role="clock" aria-label="Time of the day" min="0" max="1439" step="1">
      <output data-role="clock-text"></output>
    </div>
    <div class="tide-globe-row">
      <button type="button" data-role="now">Now</button>
      <label><span>Speed</span>
        <select data-role="speed">${createOptions(SPEEDS)}</select></label>
    </div>
    <div class="tide-globe-legend">
      <span data-role="legend-title"></span>
      <div data-role="legend-bar"></div>
      <div class="tide-globe-legend-labels" data-role="legend-labels"></div>
    </div>
    <p data-role="status" role="status"></p>
    <p class="tide-globe-credits">Tide:
      <a href="https://doi.org/10.17882/79489" target="_blank" rel="noreferrer">EOT20</a>
      (Hart-Davis et al. 2021, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank"
      rel="noreferrer">CC BY 4.0</a>), on a coarser grid. Relief:
      <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md" target="_blank" rel="noreferrer">Tilezen terrain tiles</a> and
      <a href="https://doi.org/10.7289/V5C8276M" target="_blank" rel="noreferrer">ETOPO1</a>.
      The tide only, without wind and currents. Do not use it for navigation.</p>
  </aside>`;
}

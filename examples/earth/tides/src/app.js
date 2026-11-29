// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import {Deck, MapView} from '@deck.gl/core';
import {mountInfoBox} from '../../../common/info-box.js';
import {createReliefLayer} from './relief-layer.js';
import {createStationLayers, getStationColor} from './station-layers.js';
import {renderStationPanel} from './station-panel.js';
import stationData from './stations.json';
import {mountTimeControl} from './time-control.js';

/** Zoom at which the station names appear. */
const LABEL_MIN_ZOOM = 6;

/** @typedef {import('./tide-model.js').Station} Station */

/** Milliseconds in one hour, used to align the initial time in UTC. */
const HOUR_MS = 3_600_000;

/** Build the panel gradient from the same palette as the station markers. */
const LEGEND_COLORS = [-1, 0, 1].map(fraction => `rgb(${getStationColor(fraction).join(' ')})`);

/** Mount the tide map and its controls, and return their cleanup function.
 * @param {HTMLElement} root - Example container.
 * @param {{stations?: Station[], now?: Date}} [options] - Override the station data or clock.
 * @returns {() => void}
 */
export function mountTides(root, {stations = stationData.stations, now = new Date()} = {}) {
  root.innerHTML = `
    <canvas data-role="map" aria-label="Map of tide stations on the US West Coast"></canvas>
    <aside>
      <p data-role="map-intro">Watch the tide travel north along the coast. Each station’s color shows where the water is
        in its local tidal range. Larger circles mark larger ranges.</p>
      <div data-role="time-control"></div>
      <div class="tides-legend">
        <div class="tides-legend-bar" style="background: linear-gradient(to right, ${LEGEND_COLORS.join(', ')})"></div>
        <div class="tides-legend-labels"><span>Low</span><span>Mean sea level</span><span>High</span></div>
      </div>
      <div data-role="station-panel"></div>
      <p class="tides-credits"><a href="https://tidesandcurrents.noaa.gov/" target="_blank" rel="noreferrer">NOAA CO-OPS</a>
        harmonic constants and datums (public domain). Tidal datum epoch 1983–2001.</p>
      <p class="tides-credits">AWS Terrain Tiles (Tilezen/Mapzen).
        The <a href="https://github.com/tilezen/joerd/blob/master/docs/data-sources.md" target="_blank" rel="noreferrer">Tilezen sources</a>
        use ETOPO1 for oceans and multiple sources on land. See the
        <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md" target="_blank" rel="noreferrer">required attribution</a>.</p>
      <p class="tides-credits">Predictions from harmonic constants; not for navigation.</p>
    </aside>`;

  const stationPanel = root.querySelector('[data-role="station-panel"]');
  const mapIntro = root.querySelector('[data-role="map-intro"]');
  let windowStart = new Date(Math.floor(now.getTime() / HOUR_MS) * HOUR_MS);
  let currentTime = windowStart;
  /** @type {Station | null} */
  let selectedStation = null;
  const relief = createReliefLayer({id: 'relief', waterLevel: null});
  const deck = new Deck({
    canvas: root.querySelector('[data-role="map"]'),
    // Repeat the world so that no empty band shows west of the antimeridian.
    views: new MapView({repeat: true, controller: {dragRotate: false, touchRotate: false}}),
    initialViewState: {longitude: -130, latitude: 46, zoom: 3.9},
    deviceProps: {type: 'webgl'},
    onClick: selectStation,
    // Names overlap along the coast at the overview zoom, so show them closer in.
    layerFilter: ({layer, viewport}) =>
      layer.id !== 'station-labels' || viewport.zoom >= LABEL_MIN_ZOOM
  });

  /** Refresh the marker colors, outline and selected station details. */
  function updateStations() {
    deck.setProps({
      layers: [relief, ...createStationLayers(stations, currentTime, selectedStation?.id ?? null)]
    });
    mapIntro.hidden = Boolean(selectedStation);
    if (selectedStation) {
      renderStationPanel(stationPanel, selectedStation, windowStart, currentTime);
    } else {
      stationPanel.replaceChildren();
    }
  }

  /** Select the picked station or clear the selection on empty map. */
  function selectStation({layer, object}) {
    selectedStation = layer?.id === 'stations' ? object : null;
    updateStations();
  }

  /** Apply the timeline's current time and window start together. */
  function updateTime(time, start) {
    currentTime = time;
    windowStart = start;
    updateStations();
  }

  const timeControl = mountTimeControl(root.querySelector('[data-role="time-control"]'), {
    start: windowStart,
    onChange: updateTime
  });
  const disposePanel = mountInfoBox(root.querySelector('aside'), {
    title: 'West Coast tides',
    width: 300
  });

  /** Read the current marker color through the station layer's fill accessor. */
  function readStationColor(id) {
    const layer = deck.props.layers.find(candidate => candidate.id === 'stations');
    const station = layer.props.data.find(candidate => candidate.id === id);
    return station ? layer.props.getFillColor(station) : null;
  }

  /** Project a station into canvas coordinates for a browser test click. */
  function readStationPosition(id) {
    const station = stations.find(candidate => candidate.id === id);
    if (!station || !deck.isInitialized) return null;
    return deck.getViewports()[0].project([station.longitude, station.latitude]);
  }

  const testHook = new URLSearchParams(window.location.search).has('test')
    ? {getStationColor: readStationColor, getStationPosition: readStationPosition}
    : null;
  if (testHook) window.__tides = testHook;

  /** Tear down the timeline, panel, map and test hook. */
  return () => {
    timeControl.dispose();
    disposePanel();
    deck.finalize();
    if (testHook && window.__tides === testHook) delete window.__tides;
    root.replaceChildren();
  };
}

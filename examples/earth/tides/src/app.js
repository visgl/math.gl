// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import {Deck, MapView} from '@deck.gl/core';
import {PathLayer} from '@deck.gl/layers';
import {mountInfoBox} from '../../../common/info-box.js';
import {BAY_BOUNDS, BAY_STATION_ID, isBayCloseUp} from './bay.js';
import {createReliefLayer} from './relief-layer.js';
import {createStationLayers, getStationColor} from './station-layers.js';
import {renderStationPanel} from './station-panel.js';
import stationData from './stations.json';
import {mountTimeControl} from './time-control.js';
import {getLevelAboveNavd88, getStationLevel} from './tide-model.js';

/** Closed path around the close-up area, so the edge of the one-station water level is explicit. */
const BAY_OUTLINE_PATH = [
  [BAY_BOUNDS[0], BAY_BOUNDS[1]],
  [BAY_BOUNDS[2], BAY_BOUNDS[1]],
  [BAY_BOUNDS[2], BAY_BOUNDS[3]],
  [BAY_BOUNDS[0], BAY_BOUNDS[3]],
  [BAY_BOUNDS[0], BAY_BOUNDS[1]]
];

/** Create the outline layer of the close-up area.
 * A new instance each render: deck.gl finalizes a layer that leaves the layer list.
 * @returns {PathLayer}
 */
function createBayOutline() {
  return new PathLayer({
    id: 'bay-outline',
    data: [BAY_OUTLINE_PATH],
    getPath: path => path,
    getColor: [249, 246, 239, 200],
    getWidth: 1.5,
    widthUnits: 'pixels'
  });
}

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
      <p data-role="bay-note" hidden>The close-up applies the San Francisco station’s water level
        across the central bay only. It excludes the South Bay, San Pablo Bay and Suisun Bay.
        Wet/dry shading is illustrative, not a shoreline prediction.</p>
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
  const bayNote = root.querySelector('[data-role="bay-note"]');
  const bayStation = stations.find(station => station.id === BAY_STATION_ID);
  const bayDatums =
    bayStation?.datums.NAVD88 === undefined
      ? null
      : {
          mllw: getLevelAboveNavd88(bayStation, 0),
          mhhw: getLevelAboveNavd88(bayStation, bayStation.datums.MHHW - bayStation.datums.MLLW)
        };
  let windowStart = new Date(Math.floor(now.getTime() / HOUR_MS) * HOUR_MS);
  let currentTime = windowStart;
  /** @type {Station | null} */
  let selectedStation = null;
  let bayCloseUp = false;
  const baseRelief = createReliefLayer({id: 'relief', waterLevel: null});
  let relief = baseRelief;
  const deck = new Deck({
    canvas: root.querySelector('[data-role="map"]'),
    // Repeat the world so that no empty band shows west of the antimeridian.
    views: new MapView({repeat: true, controller: {dragRotate: false, touchRotate: false}}),
    initialViewState: {longitude: -130, latitude: 46, zoom: 3.9},
    deviceProps: {type: 'webgl'},
    onClick: selectStation,
    onViewStateChange: updateViewState,
    // Names overlap along the coast at the overview zoom, so show them closer in.
    layerFilter: ({layer, viewport}) =>
      layer.id !== 'station-labels' || viewport.zoom >= LABEL_MIN_ZOOM
  });

  /** Draw the current relief and station layers. */
  function updateLayers() {
    deck.setProps({
      layers: [
        relief,
        bayCloseUp && createBayOutline(),
        ...createStationLayers(stations, currentTime, selectedStation?.id ?? null)
      ]
    });
  }

  /** Refresh the marker colors, outline and selected station details. */
  function updateStations() {
    updateLayers();
    mapIntro.hidden = Boolean(selectedStation);
    if (selectedStation) {
      renderStationPanel(stationPanel, selectedStation, windowStart, currentTime);
    } else {
      stationPanel.replaceChildren();
    }
  }

  /** Apply the current station prediction to the close-up in metres above NAVD88. */
  function updateRelief() {
    relief =
      bayCloseUp && bayStation && bayDatums
        ? createReliefLayer({
            id: 'relief',
            bayBounds: BAY_BOUNDS,
            ...bayDatums,
            waterLevel: getLevelAboveNavd88(bayStation, getStationLevel(bayStation, currentTime))
          })
        : baseRelief;
  }

  /** Toggle the close-up and its note as the view crosses its zoom or geographic limits. */
  function updateViewState({viewState}) {
    const closeUp = Boolean(bayDatums) && isBayCloseUp(viewState);
    if (bayCloseUp === closeUp) return;
    bayCloseUp = closeUp;
    bayNote.hidden = !closeUp;
    updateRelief();
    updateLayers();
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
    updateRelief();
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

  /** Project a map coordinate into canvas coordinates for browser tests. */
  function readMapPosition(longitude, latitude) {
    if (!deck.isInitialized) return null;
    return deck.getViewports()[0].project([longitude, latitude]);
  }

  /** Project a station into canvas coordinates for a browser test click. */
  function readStationPosition(id) {
    const station = stations.find(candidate => candidate.id === id);
    return station ? readMapPosition(station.longitude, station.latitude) : null;
  }

  /** Move the map directly to a browser test location. */
  function setTestViewState(viewState) {
    deck.setProps({initialViewState: viewState});
    updateViewState({viewState});
  }

  /** Tell browser tests when visible relief tiles have finished loading. */
  function isReliefLoaded() {
    return relief.isLoaded;
  }

  const testHook = new URLSearchParams(window.location.search).has('test')
    ? {
        getStationColor: readStationColor,
        getStationPosition: readStationPosition,
        getMapPosition: readMapPosition,
        isReliefLoaded,
        // True when deck.gl holds a live, loaded layer with this id.
        isLayerDrawn: id => Boolean(deck.layerManager?.getLayers({layerIds: [id]})[0]?.isLoaded),
        setViewState: setTestViewState
      }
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

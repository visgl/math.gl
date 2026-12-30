// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
import {Deck, GlobeView, LinearInterpolator} from '@deck.gl/core';
import {mountInfoBox} from '../../../common/info-box.js';
import {createCamera, createLineView, moveCamera, resizeCamera} from './camera.js';
import {createTicker, formatDate, getMinutes, limitTime, setDate, setMinutes} from './clock.js';
import {RANGE_PALETTE, TIDE_PALETTE, getGradient} from './colors.js';
import {createCut, extendLine, getLength, getPlaces} from './cut.js';
import {createFixedLayers, createLineLayers, createMovingLayers} from './layers.js';
import {createPanelHtml} from './panel.js';
import {pickCut} from './pick.js';
import {PLACES} from './places.js';
import {describeLine, describeRange, describeTide} from './readout.js';
import {
  createPixelReader,
  createReliefImage,
  createTileIndex,
  createTileSampler,
  getTileZoom,
  isSeaDepth,
  loadRelief,
  loadTile,
  sampleRelief
} from './relief.js';
import {loadAtlas, sampleAtlas} from './tide-atlas.js';
import {getFactors, getLargestHeight} from './tide-model.js';
import {createBaseSurface, createTileSurface} from './tide-surface.js';
import {createTideTextures} from './tide-textures.js';
import atlasUrl from '../assets/tides.bin?url';
import reliefUrl from '../assets/etopo1.bin?url';

/** Counter for unique names of the view buttons. */
let mountCount = 0;
/** At a speed of 1, one second of the animation is one hour of the tide. */
const SPEED = 3600;
/** Duration of a camera movement, ms. */
const CAMERA_DURATION = 1800;
/** Properties of the camera that change in a movement. */
const CAMERA_PROPS = ['longitude', 'latitude', 'zoom', 'pitch', 'bearing'];
/** A pixel is beside the globe if the nearest place is farther than this distance, pixels. */
const LARGEST_MISS = 2;
/** Distance between the pointer and its text, pixels. */
const READOUT_OFFSET = 14;
/** Number of straight parts of a circle around the Earth. */
const GLOBE_STEPS = 180;
/** Number of lines of equal height between the mean sea level and the last color. */
const CONTOUR_COUNT = 6;

/** Texts and legends of the views. */
const VIEWS = {
  height: {
    description: 'The height of the tide now, above or below the mean sea level.',
    legend: 'Tide height',
    palette: TIDE_PALETTE,
    getLabels: limit => [`−${limit} m`, '0', `+${limit} m`]
  },
  range: {
    description:
      'An upper limit of the range between high and low water. The bright lines move with the high ' +
      'water of the main tide M2. The thin lines are about one hour apart.',
    legend: 'Upper limit of the tidal range',
    palette: RANGE_PALETTE,
    getLabels: limit => ['0', `${limit / 2} m`, `${limit} m`]
  }
};

/** The panel is beside the globe if the window has this width or more, pixels. */
const WIDE_WINDOW = 760;

/** Return the points of the cut of a place. */
const getPlaceLine = ({line = []}) => line.map(([longitude, latitude]) => ({longitude, latitude}));

/**
 * Mount the globe and its panel.
 * @param {HTMLElement} root - Host element. It gives the size.
 * @param {{time?: number}} [options] - Unix time at the start, ms.
 * @returns {() => void} Removes the example.
 */
export function mountTideGlobe(root, {time = Date.now()} = {}) {
  root.innerHTML = createPanelHtml(`tide-globe-${++mountCount}`);
  const disposePanel = mountInfoBox(root.querySelector('aside'), {
    title: 'Tides of the world',
    width: 300
  });
  /** Return an element of the example. */
  const control = role => root.querySelector(`[data-role="${role}"]`);
  const abort = new AbortController();
  const isStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const place = PLACES[0];

  /** Return the width of the part of the window that the panel covers, pixels. */
  function getPanelWidth() {
    const panel = root.querySelector('aside');
    return root.clientWidth < WIDE_WINDOW ? 0 : panel.offsetLeft + panel.offsetWidth;
  }

  /** Return the size of the part of the window beside the panel, pixels. */
  function getViewSize() {
    const clientWidth = root.clientWidth - getPanelWidth();
    return {clientWidth, clientHeight: root.clientHeight};
  }

  /** Return the camera for a place. */
  function getPlaceCamera(next) {
    return createCamera(next.view ?? createLineView(getPlaceLine(next)), getViewSize());
  }

  /** Values of the controls. */
  const state = {
    view: 'height',
    limits: place.limits,
    line: getPlaceLine(place),
    time: limitTime(time),
    speed: 1,
    isPlaying: !isStill,
    camera: getPlaceCamera(place)
  };
  /** Loaded data and results. */
  const data = {
    /** @type {Float64Array} */
    factors: new Float64Array(),
    /** The line of the cut with the depths of its seabed, or null. */
    seabed: null,
    /** The cut with its fixed layers, or null. */
    cut: null,
    fixedLayers: [],
    /** The seabed and the year of this cut. */
    cutSeabed: null,
    cutYear: 0
  };
  /** Messages for the user: one text for each task. */
  const messages = {globe: '', tide: '', seabed: '', relief: ''};
  const tiles = createTileIndex(createPixelReader());
  const getElapsed = createTicker();
  /** Stops the requests for the seabed. */
  let seabedJob;
  /** Position of the mouse on the globe, or null. */
  let pointer = null;
  /** True while the user draws a line. */
  let isDrawing = false;
  /** Number of the next animation frame, or null. */
  let frame = null;

  /**
   * Create the deck.gl view. It is wider than the window, so its center is in the middle of the part
   * beside the panel. With a zoom by double click, two fast clicks are not two points of a line.
   */
  const createGlobeView = () =>
    new GlobeView({
      width: `calc(100% + ${getPanelWidth()}px)`,
      resolution: GLOBE_STEPS,
      controller: {doubleClickZoom: !isDrawing}
    });

  const deck = new Deck({
    canvas: control('globe'),
    parent: root,
    // The surface has a WebGL shader.
    deviceProps: {type: 'webgl'},
    views: createGlobeView(),
    initialViewState: state.camera,
    getCursor: ({isDragging}) => {
      if (isDragging) return 'grabbing';
      return isDrawing ? 'crosshair' : 'grab';
    },
    onViewStateChange: ({viewState}) => {
      state.camera = viewState;
      schedule();
    },
    onClick: pixel => {
      const point = isDrawing && getGlobePlace(getSight(pixel), pixel);
      if (point) addPoint(point);
    },
    onDeviceInitialized: device => {
      data.device = device;
      createSurface();
    },
    onError: error => setMessage('globe', `The globe has an error: ${error.message}`)
  });

  /** Show the message of a task. An empty text removes it. */
  function setMessage(task, text) {
    if (abort.signal.aborted || messages[task] === text) return;
    messages[task] = text;
    control('status').textContent = Object.values(messages).filter(Boolean).join(' ');
  }

  /** Return the uniforms of the globe. */
  function getTide() {
    const {limits, view} = state;
    const showsRange = view === 'range';
    return data.textures.getUniforms({
      // The shader adds the amplitudes. The range is two times this sum.
      limit: showsRange ? limits.range / 2 : limits.height,
      contourStep: limits.height / CONTOUR_COUNT,
      showsRange
    });
  }

  /**
   * Return the line of sight of a pixel: longitude and latitude at an altitude. The line of sight
   * starts at the camera, and a wall can be above it.
   */
  function getSight({x, y}) {
    const viewport = deck.isInitialized && deck.getViewports()[0];
    if (!viewport) return null;
    const [, , cameraAltitude] = viewport.unprojectPosition(viewport.cameraPosition);
    return altitude => viewport.unproject([x, y], {targetZ: Math.min(altitude, cameraAltitude)});
  }

  /** Return the place of a pixel on the globe. Beside the globe there is no place. */
  function getGlobePlace(getPlace, {x, y}) {
    if (!getPlace) return null;
    const [longitude, latitude] = getPlace(0);
    const [px, py] = deck.getViewports()[0].project([longitude, latitude]);
    return Math.hypot(px - x, py - y) > LARGEST_MISS ? null : {longitude, latitude};
  }

  /** Return the text for the place at the pointer. */
  function getReadout() {
    if (!pointer || !data.atlas) return null;
    const describe = state.view === 'range' ? describeRange : describeTide;
    const {names} = data.atlas;
    const getPlace = getSight(pointer);
    const hit = getPlace && data.cut && pickCut(getPlace, data.cut, data.factors);
    if (hit) {
      const {isSea, depth, parts} = hit.column;
      if (!isSea) return null;
      const {value, detail} = describe(names, parts, state.time);
      return {value, detail: `${detail} · ${Math.round(depth)} m deep`};
    }
    const point = getGlobePlace(getPlace, pointer);
    if (!point) return null;
    const elevation = tiles.getElevation(point);
    const depth = elevation === null ? getCoarseDepth(point.longitude, point.latitude) : -elevation;
    if (!isSeaDepth(depth)) return null;
    return describe(names, sampleAtlas(data.atlas, point.longitude, point.latitude), state.time);
  }

  /** Return the depth from the global grid, m. */
  const getCoarseDepth = (longitude, latitude) => sampleRelief(data.relief, longitude, latitude);

  /** Show the values at the pointer. */
  function updateReadout() {
    const element = control('readout');
    const readout = getReadout();
    element.hidden = !readout;
    if (!readout) return;
    element.querySelector('strong').textContent = readout.value;
    element.querySelector('span').textContent = readout.detail;
    // Stay in the window.
    const {x, y} = pointer;
    const isLeft = x + READOUT_OFFSET + element.offsetWidth > root.clientWidth;
    const isAbove = y + READOUT_OFFSET + element.offsetHeight > root.clientHeight;
    const left = isLeft ? x - READOUT_OFFSET - element.offsetWidth : x + READOUT_OFFSET;
    const top = isAbove ? y - READOUT_OFFSET - element.offsetHeight : y + READOUT_OFFSET;
    element.style.transform = `translate(${left}px, ${top}px)`;
  }

  /** Show the time in the controls. A control with the focus of the user keeps its value. */
  function updateClock() {
    if (document.activeElement !== control('date')) control('date').value = formatDate(state.time);
    const minutes = getMinutes(state.time);
    control('clock').value = minutes;
    const [hour, minute] = [Math.floor(minutes / 60), minutes % 60];
    const text = [hour, minute].map(value => String(value).padStart(2, '0')).join(':');
    control('clock-text').value = `${text} UTC`;
  }

  /** Move the camera. deck.gl reports the new camera only if there is a transition. */
  function flyTo(camera, transitionDuration = isStill ? 0 : CAMERA_DURATION) {
    state.camera = moveCamera(state.camera, camera);
    deck.setProps({
      initialViewState: {
        ...state.camera,
        transitionDuration,
        transitionInterpolator: new LinearInterpolator(CAMERA_PROPS)
      }
    });
  }

  /** Draw a frame, and continue the animation. */
  function render(now) {
    frame = null;
    const elapsed = getElapsed(now, state.isPlaying);
    if (state.isPlaying) {
      const next = state.time + elapsed * state.speed * SPEED;
      state.time = limitTime(next);
      // The animation stops at the last date.
      if (state.time < next) setPlaying(false);
      schedule();
    }
    updateClock();
    if (!data.textures) return;
    data.factors = getFactors(data.atlas.names, state.time);
    data.textures.setFactors(data.factors);
    updateCut();
    const {cut, factors} = data;
    const {bearing: cameraBearing} = state.camera;
    // A new list of layers draws the globe with the new factors.
    deck.setProps({
      layers: [
        data.base,
        data.surface,
        ...data.fixedLayers,
        ...(cut
          ? createMovingLayers(cut, {factors, limit: state.limits.height, cameraBearing})
          : []),
        ...createLineLayers(state.line, isDrawing)
      ]
    });
    updateReadout();
  }

  /** Draw at the next frame. */
  function schedule() {
    if (!abort.signal.aborted) frame ??= requestAnimationFrame(render);
  }

  /**
   * Load the seabed of the current line. The coarse relief is used if the tiles do not load. The last
   * cut stays until the seabed is ready.
   */
  async function loadSeabed() {
    seabedJob?.abort();
    const job = new AbortController();
    seabedJob = job;
    const {line} = state;
    const hasCut = data.atlas && line.length > 1;
    setMessage('seabed', hasCut ? 'Loading the seabed…' : '');
    if (!hasCut) {
      data.seabed = null;
      return;
    }
    const places = getPlaces(line);
    // Two pixels between two columns show narrow parts of the sea.
    const zoom = getTileZoom(line[0].latitude, getLength(line) / places.length / 2);
    let [getDepth, message] = [getCoarseDepth, ''];
    try {
      /** Load one tile. A new line stops the request. */
      const load = (z, x, y) => loadTile(z, x, y, job.signal);
      getDepth = await createTileSampler(places, zoom, load, getCoarseDepth);
    } catch (error) {
      // The other tiles have no use now.
      job.abort();
      message = `The seabed of the cut has few details: ${error.message}.`;
    }
    if (seabedJob !== job) return;
    setMessage('seabed', message);
    data.seabed = {line, getDepth};
    schedule();
  }

  /** Create the cut again if its seabed is new. Its vertical scale also changes with the year. */
  function updateCut() {
    const {atlas, seabed} = data;
    const year = new Date(state.time).getUTCFullYear();
    if (data.cutSeabed === seabed && data.cutYear === year) return;
    Object.assign(data, {cutSeabed: seabed, cutYear: year, cut: null, fixedLayers: []});
    if (!seabed) return;
    /** Return the upper limit of the tide in this year, m. */
    const getLargest = parts => getLargestHeight(atlas.names, parts, state.time);
    data.cut = createCut(seabed.line, {
      getDepth: seabed.getDepth,
      getParts: (longitude, latitude) => sampleAtlas(atlas, longitude, latitude),
      getLargest
    });
    data.fixedLayers = createFixedLayers(data.cut, getLargest);
  }

  /** Use a line for the cut. The same line keeps its seabed. */
  function setLine(line) {
    const isNew = line !== state.line;
    state.line = line;
    control('line-text').value = isDrawing || line.length > 1 ? describeLine(line) : '';
    if (isNew) loadSeabed();
    schedule();
  }

  /** Add a point to the line that the user draws. */
  function addPoint(point) {
    setLine(extendLine(state.line, point));
  }

  /** Start or end the drawing of a line. */
  function setDrawing(value) {
    isDrawing = value;
    deck.setProps({views: createGlobeView()});
    control('new-line').textContent = isDrawing ? 'Done' : 'New cut';
    if (isDrawing) setLine([]);
    else setLine(state.line.length > 1 ? state.line : []);
  }

  /** Go to a place of the menu. */
  function setPlace(next) {
    state.limits = next.limits;
    if (isDrawing) setDrawing(false);
    setLine(getPlaceLine(next));
    updateLegend();
    control('note').textContent = next.note;
    flyTo(getPlaceCamera(next));
  }

  /** Show the colors of the current view. */
  function updateLegend() {
    const {description, legend, palette, getLabels} = VIEWS[state.view];
    control('description').textContent = description;
    control('legend-title').textContent = legend;
    control('legend-bar').style.background = getGradient(palette);
    control('legend-labels').innerHTML = getLabels(state.limits[state.view])
      .map(label => `<span>${label}</span>`)
      .join('');
  }

  /** Play or stop the time. */
  function setPlaying(value) {
    state.isPlaying = value;
    control('play').textContent = value ? 'Pause' : 'Play';
    schedule();
  }

  for (const input of root.querySelectorAll('input[type="radio"]')) {
    input.checked = input.value === state.view;
    input.addEventListener('change', () => {
      state.view = input.value;
      updateLegend();
      schedule();
    });
  }
  control('place').value = place.id;
  control('place').addEventListener('change', ({target}) => {
    setPlace(PLACES.find(({id}) => id === target.value));
  });
  control('new-line').addEventListener('click', () => setDrawing(!isDrawing));
  control('play').addEventListener('click', () => setPlaying(!state.isPlaying));
  control('now').addEventListener('click', () => {
    setPlaying(false);
    state.time = limitTime(Date.now());
  });
  control('speed').value = state.speed;
  control('speed').addEventListener('change', ({target}) => {
    state.speed = Number(target.value);
  });
  control('date').addEventListener('change', ({target}) => {
    if (target.validity.valid) state.time = setDate(state.time, target.value);
    target.blur();
    schedule();
  });
  control('clock').addEventListener('input', ({target}) => {
    setPlaying(false);
    state.time = setMinutes(state.time, Number(target.value));
  });
  const canvas = control('globe');
  canvas.addEventListener('pointermove', ({offsetX, offsetY, buttons, pointerType}) => {
    pointer = buttons || pointerType === 'touch' ? null : {x: offsetX, y: offsetY};
    schedule();
  });
  canvas.addEventListener('pointerleave', () => {
    pointer = null;
    schedule();
  });
  /** Size of the view before the next change of the window. */
  let viewSize = getViewSize();
  const resize = new ResizeObserver(() => {
    const last = viewSize;
    viewSize = getViewSize();
    deck.setProps({views: createGlobeView()});
    flyTo(resizeCamera(state.camera, last, viewSize), 0);
  });
  resize.observe(root);
  control('note').textContent = place.note;
  updateLegend();
  setPlaying(state.isPlaying);
  setLine(state.line);

  /** Create the surface of the globe when the data and the device are ready. */
  function createSurface() {
    const {atlas, relief, device} = data;
    if (!atlas || !device) return;
    data.textures = createTideTextures(device, atlas);
    data.base = createBaseSurface(getTide, createReliefImage(relief));
    data.surface = createTileSurface(getTide, {
      onTileLoad: tile => {
        tiles.add(tile);
        schedule();
      },
      onTileUnload: tile => {
        tiles.remove(tile);
        schedule();
      },
      // A tile that did not load has no data.
      onViewportLoad: visible => {
        const isComplete = visible.every(tile => tile.data);
        setMessage('relief', isComplete ? '' : 'Some parts of the relief did not load.');
      }
    });
    schedule();
  }

  /** Load the data. */
  async function start() {
    setMessage('tide', 'Loading the tides…');
    const [atlas, relief] = await Promise.all([
      loadAtlas(atlasUrl, abort.signal),
      loadRelief(reliefUrl, abort.signal)
    ]);
    if (abort.signal.aborted) return;
    setMessage('tide', '');
    Object.assign(data, {atlas, relief});
    createSurface();
    await loadSeabed();
  }
  start().catch(error => setMessage('tide', error.message));

  /** Access for the browser test, with `?test` in the address. */
  const testHook = new URLSearchParams(window.location.search).has('test')
    ? {
        isLoaded: () => Boolean(data.surface?.isLoaded),
        getCut: () => data.cut,
        project: ({longitude, latitude}, altitude = 0) =>
          deck.getViewports()[0].project([longitude, latitude, altitude])
      }
    : null;
  if (testHook) window.__tideGlobe = testHook;

  return () => {
    for (const job of [abort, seabedJob]) job?.abort();
    cancelAnimationFrame(frame);
    resize.disconnect();
    deck.finalize();
    data.textures?.destroy();
    disposePanel();
    if (testHook && window.__tideGlobe === testHook) delete window.__tideGlobe;
    root.replaceChildren();
  };
}

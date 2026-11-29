// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors

/** Depths in meters that may get a label on the square-root depth axis. */
const DEPTH_TICKS = [50, 200, 500, 1000, 2000, 4000];

/** Chart dimensions, depth-axis margins and horizontal spans in SVG units. */
const WIDTH = 260,
  HEIGHT = 250,
  TOP = 36,
  BOTTOM = 228,
  DENSITY_LEFT = 42,
  DENSITY_RIGHT = 135,
  FREQUENCY_LEFT = 155,
  FREQUENCY_RIGHT = 250;

/**
 * Replace the panel with the location, depth chart and water column summary.
 * @param {HTMLElement} element
 * @param {ReturnType<import('./water-column.js').computeWaterColumn>} result
 * @param {{longitude: number, latitude: number, seafloorDepth: number}} location
 */
export function renderWaterColumn(element, result, {longitude, latitude, seafloorDepth}) {
  const location = `<p><strong>${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°</strong> · ETOPO1 seafloor ${Math.round(seafloorDepth)} m</p>`;
  if (!result) {
    element.innerHTML = `${location}<p>The water column needs at least two levels within the TEOS-10 range.</p>`;
    return;
  }

  const {
    levels,
    midpoints,
    pycnocline,
    hasReferenceDepth,
    mixedLayerDepth,
    truncated,
    droppedLevels
  } = result;
  const densities = levels.map(level => level.sigma0);
  const minDensity = Math.floor(Math.min(...densities) * 10) / 10;
  const maxDensity = Math.max(minDensity + 0.1, Math.ceil(Math.max(...densities) * 10) / 10);
  const maxFrequency = Math.max(1, Math.ceil(pycnocline?.frequencyCph ?? 0));
  const bottom = levels.at(-1).depth;

  /** Horizontal coordinate on the potential density anomaly axis. */
  const densityX = sigma0 =>
    DENSITY_LEFT +
    ((sigma0 - minDensity) / (maxDensity - minDensity)) * (DENSITY_RIGHT - DENSITY_LEFT);
  /** Horizontal coordinate on the linear buoyancy frequency axis. */
  const frequencyX = cph =>
    FREQUENCY_LEFT + (cph / maxFrequency) * (FREQUENCY_RIGHT - FREQUENCY_LEFT);
  /**
   * Shared vertical coordinate with depth increasing downward. A square-root scale gives the
   * upper ocean, where the mixed layer and the pycnocline are, more room than a linear scale.
   */
  const y = depth => TOP + Math.sqrt(Math.max(depth, 0) / bottom) * (BOTTOM - TOP);
  /** Intermediate depth labels that stay clear of the surface and seafloor labels. */
  const depthTicks = DEPTH_TICKS.filter(depth => y(depth) > TOP + 14 && y(depth) < BOTTOM - 14)
    .map(
      depth =>
        `<text x="${DENSITY_LEFT - 4}" y="${y(depth) + 4}" text-anchor="end">${depth} m</text>`
    )
    .join('');
  const densityPoints = levels.map(level => `${densityX(level.sigma0)},${y(level.depth)}`);
  const frequencyPoints = midpoints.map(
    level => `${frequencyX(level.frequencyCph)},${y(level.depth)}`
  );
  const mixedLayer =
    mixedLayerDepth !== null
      ? `<strong>${mixedLayerDepth.toFixed(1)} m</strong>.`
      : hasReferenceDepth
        ? 'is unavailable. No level passes the density threshold.'
        : 'is unavailable. The valid levels do not cover 10 m.';
  const mixedLayerMarker =
    mixedLayerDepth === null
      ? ''
      : `<line class="mixed-layer" x1="${DENSITY_LEFT}" x2="${DENSITY_RIGHT}" y1="${y(mixedLayerDepth)}" y2="${y(mixedLayerDepth)}"/>`;
  /** Marks the peak buoyancy frequency when a stable interval exists. */
  const pycnoclineMarker = pycnocline
    ? `<line class="pycnocline" x1="${FREQUENCY_LEFT}" x2="${FREQUENCY_RIGHT}" y1="${y(pycnocline.depth)}" y2="${y(pycnocline.depth)}"/>
    <circle class="pycnocline" cx="${frequencyX(pycnocline.frequencyCph)}" cy="${y(pycnocline.depth)}" r="3"/>`
    : '';
  /** Summary of the peak stable interval or its absence. */
  const stratification = pycnocline
    ? `<p><span class="pycnocline">Pycnocline depth</span> <strong>${pycnocline.depth.toFixed(1)} m</strong>. This marks the peak in density layering.</p>
    <p>Max N <strong>${pycnocline.frequencyCph.toFixed(2)} cph</strong>. This is the fastest rate at which displaced water would bob up and down.</p>`
    : '<p>No stable stratification detected.</p>';
  element.innerHTML = `${location}
  <svg data-role="water-column-chart" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="100%" role="img" aria-label="Potential density anomaly and buoyancy frequency by depth on a square-root depth scale, with mixed-layer and pycnocline markers when available">
    <text x="${(DENSITY_LEFT + DENSITY_RIGHT) / 2}" y="12" text-anchor="middle">σ₀ (kg/m³)</text>
    <text x="${(FREQUENCY_LEFT + FREQUENCY_RIGHT) / 2}" y="12" text-anchor="middle">N (cph, linear)</text>
    <text x="${DENSITY_LEFT}" y="30">${minDensity.toFixed(1)}</text>
    <text x="${DENSITY_RIGHT}" y="30" text-anchor="end">${maxDensity.toFixed(1)}</text>
    <text x="${FREQUENCY_LEFT}" y="30">0</text>
    <text x="${FREQUENCY_RIGHT}" y="30" text-anchor="end">${maxFrequency}</text>
    <path class="axis" fill="none" d="M${DENSITY_LEFT} ${BOTTOM}V${TOP}H${DENSITY_RIGHT} M${FREQUENCY_LEFT} ${BOTTOM}V${TOP}H${FREQUENCY_RIGHT}"/>
    <text x="${DENSITY_LEFT - 4}" y="${TOP + 4}" text-anchor="end">0 m</text>
    <text x="${DENSITY_LEFT - 4}" y="${BOTTOM + 4}" text-anchor="end">${Math.round(bottom)} m</text>
    ${depthTicks}
    <line class="axis" x1="${DENSITY_LEFT}" y1="${BOTTOM}" x2="${DENSITY_RIGHT}" y2="${BOTTOM}"/>
    <line class="axis" x1="${FREQUENCY_LEFT}" y1="${BOTTOM}" x2="${FREQUENCY_RIGHT}" y2="${BOTTOM}"/>
    <polyline class="profile" points="${densityPoints.join(' ')}"/>
    <polyline class="buoyancy" points="${frequencyPoints.join(' ')}"/>
    ${mixedLayerMarker}
    ${pycnoclineMarker}
  </svg>
  <p><span class="mixed-layer">Mixed-layer depth</span> ${mixedLayer} This estimates how deep surface mixing reaches.</p>
  ${stratification}
  ${droppedLevels ? '<p>The chart omits levels outside the TEOS-10 range.</p>' : ''}
  ${truncated ? '<p>The profile data end above this seafloor.</p>' : ''}`;
}

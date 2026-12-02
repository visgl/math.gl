// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors

/** Time between slider positions, in minutes. */
export const STEP_MINUTES = 10;
/** Duration of the interactive timeline in hours. */
export const WINDOW_HOURS = 48;
/** Forecast duration, including the extra day used to find the next turning point. */
export const FORECAST_HOURS = WINDOW_HOURS + 24;
/** Last slider position, in minutes from the start. */
const WINDOW_MINUTES = WINDOW_HOURS * 60;
/** First UTC date with room for the sample before midnight in the supported range. */
const FIRST_START_DATE = '1800-01-02';
/** Last UTC date whose 72-hour forecast ends within the supported range. */
const LAST_START_DATE = '2200-12-28';
/** Playback speed in tide minutes per second of wall time. */
const PLAY_MINUTES_PER_SECOND = 60;

/** Mount a UTC date picker and a 48-hour timeline for the tide map.
 * @param {HTMLElement} element - Host for the date, slider and playback button.
 * @param {{start: Date, onChange: (time: Date, start: Date) => void}} options
 * @returns {{setStart: (date: Date) => void, dispose: () => void}}
 */
export function mountTimeControl(element, {start, onChange}) {
  element.innerHTML = `
    <label><span>Start date</span><input type="date" data-role="date" min="${FIRST_START_DATE}" max="${LAST_START_DATE}" required></label>
    <label><span>Tide time</span><input type="range" data-role="time-slider" min="0"
      max="${WINDOW_MINUTES}" step="${STEP_MINUTES}" value="0"></label>
    <div class="tides-playback">
      <button type="button" data-role="play">Play</button>
      <output data-role="time-readout"></output>
    </div>`;

  const dateInput = element.querySelector('[data-role="date"]');
  const slider = element.querySelector('[data-role="time-slider"]');
  const button = element.querySelector('[data-role="play"]');
  const readout = element.querySelector('[data-role="time-readout"]');
  const listeners = new AbortController();
  let startTime;
  let frame = null;

  /** Update the position, readout and map to the same prediction time. */
  function showTime(minutes) {
    const time = new Date(startTime + minutes * 60_000);
    const text = `${time.toISOString().slice(0, 16).replace('T', ' ')} UTC`;
    slider.valueAsNumber = minutes;
    slider.setAttribute('aria-valuetext', text);
    readout.value = text;
    onChange(time, new Date(startTime));
  }

  /** Pause playback at its current position. */
  function pause() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    button.textContent = 'Play';
  }

  /** Replace the window and select its first time. */
  function setStart(date) {
    const timestamp = date.getTime();
    if (
      !Number.isFinite(timestamp) ||
      timestamp - STEP_MINUTES * 60_000 < Date.UTC(1800, 0, 1) ||
      timestamp + FORECAST_HOURS * 3_600_000 >= Date.UTC(2201, 0, 1)
    ) {
      throw new RangeError('The tide prediction window must stay within years 1800–2200');
    }
    pause();
    startTime = timestamp;
    dateInput.valueAsDate = date;
    showTime(0);
  }

  /** Apply a date picked by the user at midnight UTC. */
  function changeDate() {
    if (!dateInput.validity.valid || !dateInput.valueAsDate) {
      dateInput.valueAsDate = new Date(startTime);
      return;
    }
    setStart(dateInput.valueAsDate);
  }

  /** Stop playback when the user scrubs to a time. */
  function scrub() {
    pause();
    showTime(slider.valueAsNumber);
  }

  /** Play from the slider position, or restart after reaching the end. */
  function togglePlay() {
    if (frame !== null) {
      pause();
      return;
    }
    if (slider.valueAsNumber === WINDOW_MINUTES) showTime(0);
    const from = slider.valueAsNumber;
    const startFrame = performance.now();
    button.textContent = 'Pause';

    /** Advance in whole slider steps based on elapsed wall time. */
    function advance(timestamp) {
      const elapsed = Math.max(0, timestamp - startFrame);
      const steps = Math.floor((elapsed * PLAY_MINUTES_PER_SECOND) / (1000 * STEP_MINUTES));
      const minutes = Math.min(WINDOW_MINUTES, from + steps * STEP_MINUTES);
      if (minutes !== slider.valueAsNumber) showTime(minutes);
      if (minutes === WINDOW_MINUTES) pause();
      else frame = requestAnimationFrame(advance);
    }

    frame = requestAnimationFrame(advance);
  }

  /** Release the event listeners and any pending animation frame. */
  function dispose() {
    pause();
    listeners.abort();
    element.replaceChildren();
  }

  dateInput.addEventListener('change', changeDate, {signal: listeners.signal});
  slider.addEventListener('input', scrub, {signal: listeners.signal});
  button.addEventListener('click', togglePlay, {signal: listeners.signal});
  setStart(start);
  return {setStart, dispose};
}

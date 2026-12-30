// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
//
// Unix times in ms for the controls. The dates and the hours are in UTC.

/** One minute, ms. */
const MINUTE = 60000;
/** One day, ms. */
const DAY = 1440 * MINUTE;
/** First day. The nodal corrections of math.gl start with the year 1800. */
export const FIRST_DATE = '1800-01-01';
/** Last day. The nodal corrections of math.gl end with the year 2200. */
export const LAST_DATE = '2200-12-31';
/** Longest step of the animation, ms. A slow frame does not make a jump. */
const LONGEST_FRAME = 100;

/** Return the start of the day of a time, ms. */
const getDay = time => Math.floor(time / DAY) * DAY;

/** Return the date of a time, for example `2026-12-30`. */
export function formatDate(time) {
  return new Date(time).toISOString().slice(0, 10);
}

/** Return the whole minutes from the start of the day. */
export function getMinutes(time) {
  return Math.floor((time - getDay(time)) / MINUTE);
}

/** Return a time with other minutes on the same day. */
export function setMinutes(time, minutes) {
  return getDay(time) + minutes * MINUTE;
}

/**
 * Return a time with another date.
 * @param {number} time - Unix time, ms.
 * @param {string} date - For example `2026-12-30`. An empty text has no effect.
 */
export function setDate(time, date) {
  const day = Date.parse(date);
  return Number.isFinite(day) ? limitTime(day + time - getDay(time)) : time;
}

/** Return the nearest time that the tide model has. */
export function limitTime(time) {
  return Math.min(Date.parse(LAST_DATE) + DAY - 1, Math.max(Date.parse(FIRST_DATE), time));
}

/**
 * Create a function that measures the frames of an animation.
 * @returns {(now: number, isPlaying: boolean) => number} Returns the duration since the last frame,
 *   ms. It is 0 in a pause and for the first frame after it.
 */
export function createTicker() {
  let last = null;
  return (now, isPlaying) => {
    const elapsed = isPlaying && last !== null ? Math.min(LONGEST_FRAME, now - last) : 0;
    last = isPlaying ? now : null;
    return elapsed;
  };
}

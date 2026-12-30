// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors

/**
 * A place with a line for the cut, or with a view.
 * @typedef {object} Place
 * @property {string} id
 * @property {string} name
 * @property {string} note - One or two sentences about the tide.
 * @property {{height: number, range: number}} limits - Tide height and tidal range of the last
 *   color, m.
 * @property {[number, number][]} [line] - Longitude and latitude of the points of the cut. The first
 *   point is at the left of the view.
 * @property {import('./camera.js').View} [view] - The default is a view of the line.
 */

/** @type {Place[]} */
export const PLACES = [
  {
    id: 'world',
    name: 'World',
    note: 'The tide is a system of long waves. They turn around points that have almost no tide.',
    view: {longitude: -35, latitude: 25, radius: 6100000},
    limits: {height: 1.5, range: 6}
  },
  {
    id: 'fundy',
    name: 'Bay of Fundy',
    note: 'The bay makes the tide larger. The limit of the range grows from 4 m to 15 m.',
    line: [
      [-67.6, 43],
      [-66.5, 44.4],
      [-65.3, 45.05],
      [-64.9, 45.22],
      [-64.7, 45.27],
      [-64.58, 45.345],
      [-64.48, 45.362],
      [-64.3, 45.355],
      [-64, 45.32],
      [-63.75, 45.35]
    ],
    limits: {height: 6, range: 15}
  },
  {
    id: 'bristol',
    name: 'Bristol Channel',
    note: 'The channel gets narrow and shallow. The limit of the range grows from 5 m to 14 m.',
    line: [
      [-7.5, 50.3],
      [-5.5, 51.1],
      [-4.2, 51.3],
      [-3.3, 51.33],
      [-2.9, 51.45]
    ],
    limits: {height: 6, range: 14}
  },
  {
    id: 'channel',
    name: 'English Channel',
    note: 'High water needs more than 7 hours from the Atlantic Ocean to the Strait of Dover.',
    line: [
      [-6.5, 48.9],
      [-3, 49.7],
      [-1, 50.1],
      [0.5, 50.4],
      [1.2, 50.85],
      [1.8, 51.2]
    ],
    limits: {height: 4, range: 12}
  },
  {
    id: 'north-sea',
    name: 'North Sea',
    note: 'A wave goes south along the British coast. It needs 13 hours, so there are two high waters.',
    line: [
      [1.7, 51.3],
      [2.3, 52.3],
      [1.6, 53.3],
      [0.5, 54.5],
      [-1, 57.5],
      [-0.9, 60.2]
    ],
    limits: {height: 3, range: 7}
  },
  {
    id: 'patagonia',
    name: 'Patagonia',
    note: 'A wave goes north along the coast. High and low water are there at the same time.',
    line: [
      [-68, -52.6],
      [-68.3, -50.6],
      [-66.2, -48.9],
      [-65.1, -47.6],
      [-65.3, -46],
      [-64.4, -44.4],
      [-63, -42.6],
      [-62.6, -41.2]
    ],
    limits: {height: 5, range: 12}
  },
  {
    id: 'cook-strait',
    name: 'Cook Strait',
    note: 'The two sides of New Zealand have high water about 5 hours apart.',
    line: [
      [172, -39.6],
      [174.1, -40.6],
      [174.55, -41.1],
      [174.55, -41.4],
      [174.9, -41.9],
      [176.5, -42.8]
    ],
    limits: {height: 1.5, range: 4}
  },
  {
    id: 'california',
    name: 'Gulf of California',
    note: 'The mouth and the head have high water about 6 hours apart. The middle has a small tide.',
    line: [
      [-107.8, 22.6],
      [-109.5, 25],
      [-111.3, 27],
      [-112.6, 28.6],
      [-113.3, 30],
      [-114.5, 31.4]
    ],
    limits: {height: 4, range: 9}
  },
  {
    id: 'tonkin',
    name: 'Gulf of Tonkin',
    note: 'Most coasts have two high waters each day. The head of this gulf has only one.',
    line: [
      [109.5, 16.8],
      [107.9, 18.4],
      [107.9, 20],
      [108.9, 21.2]
    ],
    limits: {height: 3, range: 7}
  }
];

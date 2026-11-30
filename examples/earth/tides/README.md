# West Coast tides

Run `yarn workspace math.gl-tides start` from the repository root.
Build with `yarn workspace math.gl-tides build`.
The website lazy-loads the same renderer.

The map shows the tide as a wave that travels along the US West Coast. On most
days, high water reaches San Diego first and south-east Alaska a few hours later.
Press **Play** to see it move north.

## What the map shows

- **Stations.** Each circle is a NOAA CO-OPS harmonic station. The colour is the
  water level as a fraction of the station's own range:
  (h − MSL) / ((MHHW − MLLW) / 2). Blue is low water, white is mean sea level,
  and orange is high water. The circle size is the range MHHW − MLLW. With a
  fraction, a small range in California shows the phase as clearly as a large
  range in Alaska.
- **Station panel.** Click a station to see its 48-hour curve, the next high and
  low water in UTC and in the station's time zone, and its datums. All heights
  are in metres above MLLW at that station.
- **Central bay close-up.** At zoom 10 and closer over the central San Francisco
  Bay (Golden Gate to the Bay Bridge, with Richardson Bay), the relief
  illustrates covered ground (blue), uncovered intertidal ground between MLLW
  and MHHW (sand), and dry land. The water level is the San Francisco station (9414290)
  only. The example does not apply it to the South Bay, San Pablo Bay or Suisun
  Bay, because their range and timing are different. An outline marks the box.
- **No sea fill.** The map does not show a water level between stations. That
  needs a tide model, which is out of scope for `@math.gl/earth/ocean`.

## Functions

- `getTideHeight(constituents, date, {datumOffset})` from `@math.gl/earth/ocean`
  gives the height at a station from its harmonic constituents. `datumOffset` is
  MSL − MLLW, so the result is a height above MLLW.
- `JulianDate.fromUnixMilliseconds(ms, 0, 'UT1')` from `@math.gl/earth/celestial`
  makes the time argument. The example treats UTC as UT1. The difference is less
  than 1 s, which does not change a tide height.

The node tests compare the stored constants with NOAA's published 6-minute
predictions for San Diego, San Francisco and Seattle. The largest difference is
less than 2 mm over 48 hours.

## Relief

The base map decodes AWS Terrain Tiles (Terrarium encoding) in the fragment
shader with nearest sampling. The bay close-up compares the decoded terrain
heights with station water levels converted to NAVD88. Terrarium is an
elevation encoding, not a guarantee of vertical datum. Tilezen blends coastal
sources, including [ETOPO1, which NOAA references to sea level](https://www.ngdc.noaa.gov/mgg/global/relief/).
The terrain heights in the close-up have not been checked against a common
NAVD88 reference, so the wet/dry boundary is illustrative, not a mapped
shoreline or a flood prediction. The water level and datums are shader
uniforms, so the animation does not load or decode the tiles again.

## Data

- Harmonic constants and datums: [NOAA CO-OPS](https://tidesandcurrents.noaa.gov/)
  metadata API (`harcon.json` and `datums.json`, metric), retrieved 2026-11-29.
  NOAA data is public domain. Tidal datum epoch 1983–2001.
- Relief: AWS Terrain Tiles (Tilezen/Mapzen). The
  [Tilezen sources](https://github.com/tilezen/joerd/blob/master/docs/data-sources.md)
  use ETOPO1 for oceans and multiple sources on land. See the
  [required attribution](https://github.com/tilezen/joerd/blob/master/docs/attribution.md).

To refresh the station data, run `node scripts/fetch-stations.mjs` in this folder.
The script stops on a constituent that `getTideHeight` does not support.

Predictions from harmonic constants; not for navigation.

## Regression checks

From the repository root, run `yarn test-examples:node tides` and
`yarn test-examples:browser tides`.

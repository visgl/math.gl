# Tides of the world

Run `yarn workspace math.gl-tide-globe start` from the repository root.
Build with `yarn workspace math.gl-tide-globe build`.

The globe shows the ocean tide of the whole world at each moment from the year 1800 to
the year 2200. The browser calculates the tide. No forecast server is necessary.

## Views

- **Height.** The height of the tide now. It is orange above the mean sea level, and blue
  below it. The thin lines connect places with equal heights.
- **Range.** An upper limit of the range between high and low water: two times the sum of
  the amplitudes in this year. The largest real range of a year is usually 70 % to 95 % of
  this limit. The bright lines show where the main tide M2 has its high water now. They
  turn around points where M2 has no height. The thin lines are about one hour apart.
  Lines fade where the amplitude of M2 is less than 2 cm, because its phase has a large
  error there.

**Place** moves the camera to a coast with a special tide and shows a cut through the
sea. The cut stands on the globe along a line. Its lower part has the seabed, and its
upper part has the tide. The white line is the water now. The thin lines are the mean
sea level and the upper and lower limits of the tide in this year.

Click **New cut**, then click the sea for each point of your own line. Click **Done** at
the end. This needs a mouse or a touch screen, but the places of the menu also work with
the keyboard.

A label at the pointer gives the values of the view: the height and the next high or low
water, or the upper limit of the range.

## Calculation

The tide is a sum of regular waves, the tidal constituents:

    h(t) = Σ f · H · cos(a · t + V0 + u − κ)

`@math.gl/earth/ocean` supplies the astronomical part of each constituent for a year:

- `getTidalEquilibriumArgument(name, year)` gives the angle V0 + u.
- `getTidalNodeFactor(name, year)` gives the factor f.

A tide model supplies the amplitude H and the phase κ of each place. The example keeps
them as the parts H · cos κ and H · sin κ. These parts change smoothly between two
places, but the phase jumps from 360° to 0°.

With these parts, the time and the place are separate. For eight constituents, a moment
has 16 factors for the whole world:

    h = Σ (H · cos κ) · (f · cos θ) + (H · sin κ) · (f · sin θ),  θ = a · t + V0 + u

The parts are in textures. The fragment shader calculates the sum for each pixel. In an
animation, only one small texture with the 16 factors changes in each frame. The cut and
the label at the pointer use the same formula on the CPU. A test compares this formula
with `getTideHeight`, and a browser test compares it with the colors on the globe.

## Comparison with tide stations

The reference is the tide from the 37 standard constituents of a NOAA station, without the
two seasonal constituents SA and SSA. The comparison uses 3000 moments in 2026 and 2027.

| Station | Standard deviation of the tide | RMS error of the example |
| --- | --- | --- |
| Bar Harbor, Maine | 113 cm | 10 cm |
| Boston, Massachusetts | 99 cm | 10 cm |
| La Jolla, California | 50 cm | 4 cm |
| Key West, Florida | 16 cm | 3 cm |
| Eastport, Maine | 189 cm | 26 cm |
| Seattle, Washington | 107 cm | 116 cm |

The table shows 6 of 112 stations. For the 112 stations, the median error is 6 cm. As a
part of the standard deviation, the median is 16 %. For 90 % of the stations, the error is
less than 22 cm. Seattle shows the main limit of the data: the grid is too coarse for
narrow inland waters, and the result is wrong there.

NOAA has 1374 stations with harmonic constants. We selected the 112 stations by hand,
before the comparison. They are on the coasts of North and Central America, in Ecuador and
on islands. No station is on the continents of Europe, Africa, Asia or Australia, so the
error there is not known.

## Limits

- The example shows only the tide. It has no wind, no air pressure, no seasons and no
  currents.
- The grid has 0.5° between two nodes, and 0.125° in seven areas. Lagoons, fjords and
  mouths of rivers can be wrong.
- The corrections f and u have one value for each year, as in `getTideHeight`. So the height
  has a small jump at each New Year. In a test with 71 years and a world grid of 1°, the jump
  was less than 4 cm in 99 % of the cases, and 23 cm in the worst case.
- The heights refer to the mean sea level, and not to the zero level of a nautical chart.
- The two parts of a cut have different vertical scales. The cut does not show which
  ground falls dry.

Do not use the results for navigation.

## Data

- **Tide:** EOT20, Hart-Davis et al. (2021), <https://doi.org/10.17882/79489>, with the
  license [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The paper is in Earth
  System Science Data 13, 3869–3884, <https://doi.org/10.5194/essd-13-3869-2021>. The
  example uses 8 of the 17 constituents on coarser grids. `assets/tides.provenance.json`
  has all changes.
- **Relief:** [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) (Tilezen),
  with the [required attribution](https://github.com/tilezen/joerd/blob/master/docs/attribution.md).
- **Relief of the whole Earth:** ETOPO1, Amante and Eakins (2009),
  <https://doi.org/10.7289/V5C8276M>. `assets/etopo1.bin` is a copy of the 0.5° grid of the
  bathymetry example.
- **Stations of the comparison and of the tests:** harmonic constants from
  [NOAA CO-OPS](https://tidesandcurrents.noaa.gov/), retrieved 2026-12-30.

To make `assets/tides.bin` again, download `ocean_tides.zip` (1.2 GB) from the EOT20 page
and extract it. Then run these commands in this folder:

    pip install -r scripts/requirements.txt
    python scripts/prepare-data.py <folder with the NetCDF files>

## Notes about deck.gl

- The color of the tide is GLSL code in a `BitmapLayer`, so the example uses WebGL
  (`deviceProps: {type: 'webgl'}`).
- The factors of the time are in a texture, and not in the uniforms. Without this, each
  terrain tile gets new uniforms in each frame, and this needs much script time.
- `tides.bin` is a gzip file, but its name does not end with `.gz`. Many servers send a
  `.gz` file with the header `Content-Encoding: gzip`. The browser then decompresses it
  before the example does.

## Tests

From the repository root, run `yarn test-examples:node tide-globe` and
`yarn test-examples:browser tide-globe`.

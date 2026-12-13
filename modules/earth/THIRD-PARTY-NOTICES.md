# @math.gl/earth: sources and notices

This index distinguishes adapted or vendored source, separately installed
dependencies, datasets, and scientific references. It supplements the full
[package license](./LICENSE), source headers, and adjacent notices; it does not
replace or relicense them. Versions below identify the audited sources, not the
latest available upstream releases.

| Source / author | Use and retained notice |
| --- | --- |
| Charles Karney / GeographicLib 1.50.1 | Adapted geoid interpolation and PGM parsing; MIT, [LICENSE](./LICENSE). |
| Vladimir Agafonkin / SunCalc | Adapted lunar calculations; BSD-2-Clause, [SunCalc notice](./LICENSE-SUNCALC). Sun-position code also cites the astronomical equations of Louis Strous. |
| Lukas Hošek and Alexander Wilkie | Derived 1.4a sunlight/sky model data; BSD-3-Clause, [model notice](./LICENSE-HOSEK-WILKIE). |
| Bretton Wade / YaleBrightStarCatalog | Derived bright-star data; [catalogue notice](./LICENSE-BRIGHT-STARS); the source records the pinned upstream commit. |
| ECMA International / Temporal contributors | Vendored `@js-temporal/polyfill` 0.5.1; ISC, [provenance](https://github.com/visgl/math.gl/blob/master/modules/earth/src/timezone/vendor/temporal/README.md), [license](./src/timezone/vendor/temporal/LICENSE.txt). |
| V8 authors / JSBI | JSBI 4.3.2 bundled with Temporal; Apache-2.0, [license](./src/timezone/vendor/temporal/JSBI-LICENSE.txt). |
| PhotoStructure and tz-lookup contributors | Vendored `@photostructure/tz-lookup` 11.7.0 algorithm/table; CC0-1.0, [provenance](https://github.com/visgl/math.gl/blob/master/modules/earth/src/timezone/vendor/tz-lookup/README.md), [dedication](./src/timezone/vendor/tz-lookup/LICENSE.txt). |
| NGA / GeographicLib EGM96 distribution | Optional geoid grids; public-domain model data, [provenance, resolution and checksum manifest](./data/geoid/README.md). |
| IOC, SCOR and IAPSO / TEOS-10 manual (IOC et al. 2010); IAPWS; Roquet et al. (2015); McDougall et al. (2014); Unesco (1981, Tech. Pap. Mar. Sci. 36; 1983, Tech. Pap. Mar. Sci. 44); Hill, Dauphinee and Woods (1986, IEEE J. Oceanic Eng. 11, 109-112); Fritsch and Carlson (1980, SIAM J. Numer. Anal. 17, 238-246); Fritsch and Butland (1984, SIAM J. Sci. Stat. Comput. 5, 300-304); Moler (2004, Numerical Computing with MATLAB, ch. 3); TEOS-10 manual section 3.27 | Scientific formulation of the optional `ocean` entry: Gibbs-function coefficients (IAPWS R13-08 and SR7-09), 75-term specific-volume coefficients, the freezing polynomial, the PSS-78 conductivity-salinity polynomials with the low-salinity extension, and the dynamic height anomaly with its PCHIP interpolation. The code is an original implementation from the published equations. |
| SCOR/IAPSO WG127 / GSW-C 3.06.16 | Offline comparator only, not distributed. It checks the PSS-78, potential temperature, potential density, N² and dynamic height functions. Its licence permits redistribution "without modification", so no GSW source is copied. The test controls store the GSW check values of `gsw_check_data.h` and values from the compiled, unmodified GSW-C; see `modules/earth/scripts/ocean/generate-seawater-reference.py`. The geostrophic velocity controls come from a standalone Decimal script, `generate-geostrophic-reference.py`. |
| Chen and Millero; Fofonoff and Millard; Wong and Zhu; Del Grosso; Mackenzie; Francois and Garrison; Ainslie and McColm | Published sound-speed and absorption equations of the `ocean` entry; scientific references. |
| Schureman (1958), U.S. Coast and Geodetic Survey Special Publication 98; Parker (2007), NOAA Special Publication NOS CO-OPS 3 | Tide prediction of the `ocean` entry: mean longitudes, constituent arguments and node-factor formulas. U.S. government works. The code is an original implementation from the published formulas. |
| NOAA CO-OPS | Test controls only, not distributed in the package: the harmonic constants and 2026 hourly predictions of station 9414290 in `modules/earth/test/ocean/data/tide-noaa-9414290-2026.json`. Public-domain NOAA data, kept unchanged and attributed. These fixtures are not official NOAA products. |
| OpenStreetMap and Timezone Boundary Builder contributors | Optional simplified timezone boundaries, ODbL-1.0; [source and modifications](./data/timezone/README.md), [full license](./data/timezone/LICENSE-ODbL.txt). The MIT code license does not relicense this database. |

The `astronomy-engine` runtime dependency supplies planetary ephemerides under its own
MIT license. Source comments cite the physical data and photometric papers used
by the original math.gl adapters; these are scientific references, not assertions
that the authors supplied the adapter code. The consolidated [references page](https://math.gl/docs/references-and-credits)
links the principal astronomical and rendering models.

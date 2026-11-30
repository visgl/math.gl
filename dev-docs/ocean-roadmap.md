{/* SPDX-License-Identifier: MIT */}
{/* SPDX-FileCopyrightText: Copyright (c) vis.gl contributors */}

# Ocean roadmap

Status updated November 19, 2026. Discussion: [RFC #613](https://github.com/visgl/math.gl/issues/613).

`@math.gl/earth/ocean` is an optional entry point with no datasets, no runtime imports and
no downloads. Each function declares its input domain, throws `RangeError` outside it, and
has a pinned reference, stored controls and a declared error gate.

| Tranche | Scope | Status / qualification gate |
| --- | --- | --- |
| **O1: Seawater state** | TEOS-10 subset: Reference and Absolute Salinity, Conservative Temperature, density, freezing temperature, sound speed, pressure ↔ height | Implemented. GSW-C 3.06.16 check casts and edge controls at the GSW check tolerances. No atlas. |
| **O2: Classic sound speed** | Chen–Millero (UNESCO), Del Grosso, Mackenzie | Implemented. UNESCO and APL-UW check values; independent 40-digit evaluation; published agreement bands. |
| **O3: Absorption** | Francois–Garrison 1982, Ainslie–McColm 1998 | Implemented. APL-UW TR 9407 Table 2 values; independent 40-digit evaluation. |
| **O4: Harmonic tide prediction** | Height from caller-supplied constituents; astronomical arguments and node factors | **Done.** NOAA CO-OPS 2026 predictions for station 9414290 within 1.3 mm (gate 0.01 m). Uses the `JulianDate` of PR #284. |
| **O5: Rays and waves (optional)** | Rays in a layered sound-speed profile; linear wave dispersion | Future. Analytic cases and an independent integrator. |
| **O6: CTD casts** | PSS-78 conductivity ↔ Practical Salinity, potential temperature, potential density, N²; dynamic height anomaly; geostrophic velocity | **Done** in #767 (O6a) and #771 (O6b). O6a: GSW-C 3.06.16 controls; gates between 1.3e-10 and 6.2e-10, and 1.6e-14 1/s² for N². O6b: Dynamic height anomaly: 12 GSW-C controls within 5.525e-7 m²/s² (largest error 2.7e-10). Geostrophic velocity: relative 1e-12 against Decimal controls. |

## Example

The bathymetry example shows the sound-speed profile from the surface to the seafloor at a
selected point, marks the depth of minimum sound speed, and shows absorption at a selected
frequency.

## Not in scope

- The full GSW library: the SAAR atlas, sea ice and the exact Gibbs-function sound speed.
- Tidal constituent datasets and station catalogues.
- Ocean models, tide models and navigation-grade depth.
- Vertical datum conversion; `@math.gl/earth/geoid` stays the height-conversion foundation.

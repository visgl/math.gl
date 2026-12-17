# CHANGELOG

## v5.0.7

- Recognize projected EPSG authority axis orders and connect closed loops to nearby lines in line networks (#795, #799).
- Expose oriented box projection radius and skip collapsed triangles at primitive poles and tips (#800, #813).
- Reuse idle module workers between compatible tasks (#814).
- Improve website mobile layout, navigation, table scrolling, example controls, and styling (#805–#811).
- Update development dependencies and improve CI artifact and coverage handling (#790–#792, #796–#798, #815).

## v5.0.6

- Add opt-in vertex tangent generation (#770).
- Add ocean dynamic height and geostrophic velocity, and correct the upper PSS-78 salinity endpoint (#771, #773).
- Support OGC URN and URI CRS identifiers and authority axis order (#772).
- Support composite joins, sibling `UNNEST`, and whole-result windows in Arrow SQL while preserving output field order (#776, #785).
- Add solar image coordinates and Earth-observer solar ephemeris (#781).
- Add a bathymetry water-column tab and a West Coast tides example (#779, #780, #786).
- Update the website’s deck.gl dependencies and development middleware (#777, #782, #788).

## v5.0.5

- Add celestial time, reference frames, solar system body data, and eclipse calculations (#284).
- Add harmonic tide prediction, CTD conversions, and buoyancy frequency to `@math.gl/earth/ocean` (#765, #767).
- Add `parseUTF8NumberExact` and keep `Matrix4.lookAt` valid when up is parallel to the line of sight (#761, #762).
- Expand Arrow SQL relational support to align with GPU SQL (#768).
- Use named exports in projection entry points and document how triangle subdivision samples transform rejection (#763, #766).

## v5.0.4

- Support lookup joins after Arrow SQL `UNNEST` and cast Arrow lists to fixed-size arrays (#754, #756).
- Infer streaming Arrow query schemas from the first batch and expose zero-copy Arrow UTF-8 row reads (#751, #758).
- Add general polygon overlay operations to geometry (#759).
- Preserve UTM positions across zone edges (#757).

## v5.0.3

- Fix Euler angle extraction near gimbal lock and quaternion angle calculation for equal rotations (#734, #735).
- Expose lightweight SQL columnar predicates and support more Arrow storage types in portable predicates (#737, #738).
- Add planar Delaunay triangulation to geometry processing (#736).
- Add zero-copy Arrow column projection, preserve Arrow batch and schema metadata, and expose compiled portable predicates and reusable Arrow SELECT projections (#740–#742, #744, #749).
- Inspect WKT headers, preserve WKB member dimensions, expose WKB ring offsets, and decode WKT into native GeoArrow chunks with configurable storage (#743, #745, #746, #750).
- Add a standalone TWKB codec under `@math.gl/core/twkb` (#747).

## v5.0.2

- Add spatial SQL polygon dissolve, shared-boundary simplification, and validity diagnostics (#703, #722, #730).
- Add route merging and densification, geodesic proximity for point sets and routes, and native GeoArrow results for route and label functions (#721, #727–#729).
- Plan indexed spatial joins and avoid fragmented Arrow outputs across lookup batches (#720, #726).
- Share planar topology kernels and build line networks from flat binary lines (#723, #731).
- Add a cooling Earth orbital shot and WebGPU HDR surfaces to Tectonic Time Machine, and stabilize camera-scaled projection checks (#707, #710, #732).

## v5.0.1

- Add Arrow DataFrame and GeoDataFrame operations for SQL, viewport filtering, CRS transforms, and spatial joins.
- Expand spatial SQL with route snapping and playback, clipping, hulls, buffers, overlays, topology-preserving simplification, and WGS84 geodesic measurements.
- Add Arrow SQL LEFT JOIN, binary and date grouping, and date ordering. Speed up grouping, sorting, and UNNEST.
- Preserve valid CRS metadata in spatial SQL output and support conversions between GeoArrow encodings.
- Add regional terrain watershed analysis, accelerate terrain cutout reconciliation, and expose atmosphere optics functions.

## v5.0.0

- Consolidate math.gl into seven packages with focused entry points for coordinate systems, projections, global grids, terrain, geometry, Earth science, SQL and worker tasks.
- Add Arrow-native spatial SQL, composable visualization scales, GeoArrow geometry views, and portable predicates for nested and temporal columns.
- Flatten package subpaths, retire duplicate color and spatial SQL entry points, and share constructors across CommonJS entry points (#666, #667, #669, #671, #672).
- Validate geometry attribute and index contracts and accelerate SQL array construction from float columns (#668, #670).
- See [What’s New](docs/whats-new.md) and the [Upgrade Guide](docs/upgrade-guide.md) for how to move from v4.

## v5.0.0-rc.2

- Expose a focused SQL query entry point (#658).
- Accept Date and binary Arrow predicate literals and preserve batch metadata when gathering Arrow rows (#657, #660).
- Preserve mixed numeric Arrow predicate comparisons (#659).
- Write WKT directly from native GeoArrow buffers (#661).
- Reject incomplete geoid PGM rasters (#662).

## v5.0.0-rc.1

- Add spatial SQL functions for geometry construction and inspection, planar predicates, route linear referencing, SRID and Web Mercator transforms, and XYZ tile queries. Expose flat spatial SQL entry points and use native GeoArrow buffers (#616, #630–#635, #642–#649, #654).
- Add SQL function packages for scalar, aggregate, standalone and lateral table functions, and support typed Arrow column metadata (#614, #615, #626–#628).
- Add natural breaks, cyclic and bivariate coloring, power and symmetric-log transforms, nice bounds, units and legend guidance, plus an interactive scale gallery (#617, #618, #621–#625).
- Add TEOS-10 seawater state and acoustics through `@math.gl/earth/ocean` and a sound-speed panel in the bathymetry example (#619, #620, #639).
- Share zero-copy GeoArrow views and union schemas, and read semantic Z and M ordinates (#636, #650, #651).
- Expose focused DGGS decoder subpaths, fix spherical interpolation for parallel and opposite vectors, and measure rendering scales on the CRS body (#612, #640, #653).
- Organize the tectonics and ice age examples under Showcase (#609).

## v5.0.0-beta.12

- **Breaking:** Consolidate Arrow, GeoArrow and WKB integration into `@math.gl/core/arrow` and `@math.gl/geometry/arrow`, and move Web Mercator to `@math.gl/geospatial/web-mercator`. Organize core matrix, color and UTF-8 APIs and unify SQL scales under `@math.gl/sql/scales` (#608).

- SQL: register PostGIS-aligned spatial functions and Turf operations to derive Arrow columns.
- SQL: expand list and map columns through experimental SQL UNNEST with left joins and ordinality

- feat(geometry): Add `EarcutOptions.triangulation` to choose upstream `fast` clipping or `balanced` clipping that reduces long triangle fans. Use the shared balanced strategy for projection-domain warp seeds.

- fix(geometry): Port upstream Earcut touching-ring and bridge-healing fixes, indexed hole bridging, radix sorting, convex-ring acceleration, and iterative polygon splits. Preserve precomputed areas and projection planes. Triangle order and valid diagonal choices may change.
- SQL: add `EPOCH_MS` for DATE and microsecond TIMESTAMP interoperability with JavaScript time values
- SQL: compose Arrow scales inside conditional expressions with resolved legend metadata

- feat(sql): Add fixed ordinal and threshold color mappings, computed quantile palettes, Arrow schema binding, and a parsed scale AST adapter with backend conformance fixtures (#589, #593, #595–#597).
- feat(sql): Support named query parameters and binary inputs, immutable parameter snapshots, and query dependency comparison (#602, #604).
- **Breaking:** Clean projection exports and align SQL entrypoint names (#603).
- feat(terrain): Add conforming resident tile cutouts with paired skirts, incremental and geographic cutouts, concave polygons, holes and polygon IDs. Qualify cutout partition scaling through 512 residents (#583, #586, #588, #605).
- fix(geometry): Bridge Earcut holes at a shared vertex and extract rotations from reflected bounding boxes (#594, #606).
- ci: Synchronize mobile fullscreen checks with hydration and UI state, reuse example builds, and run full solar browser conformance on affected changes and nightly (#585, #587).

## v5.0.0-beta.11

- **Breaking:** Rename the standalone `@math.gl/expressions` package to `@math.gl/sql`. Update package dependencies and imports to the new name (#571).
- feat(sql): Add Arrow string functions, nested-value extraction and CASE results, and an Arrow RecordBatch type guard. Preserve schemas in empty streaming batches (#550, #564, #569, #572, #579).
- feat(sql): Add portable visualization scale descriptors and SQL syntax, Arrow domain resolution, compiled color scales, and incremental domains with bounded quantile sketches (#575, #576, #580, #581).
- feat(sql): Convert scale palettes between sRGB, Display P3 and Rec.2020, and pack IEEE binary16 color components with ties-to-even rounding (#582).
- feat(terrain): Add affine cell metrics, depression filling, watershed accumulation, and sampled regional viewsheds (#560, #566, #567, #570).
- feat(terrain): Plan and split convex cutouts with paired skirts, certify geographic LOD screen-space error, and qualify terrain morphs across pole sectors (#557, #558, #573, #578).
- feat(terrain): Extend rotating collider sweep coverage to boxes, hulls, capsules, and spheres. Improve worker edit allocation and timing (#549, #559, #561–#563, #565).
- feat(geospatial): Add spatial reference metadata helpers (#577).
- fix(geometry): Handle polygon cuts on rounded grid lines and reduce subdivision transform calls (#568, #574).
- **Breaking:** Remove WebGL enums from geometry utilities and replace remaining TypeScript enums (#553, #554).
- docs: Clarify API reference and TSDoc requirements, Euler rotation order, and numeric array layout (#555, #556).

## v5.0.0-beta.10

- feat(arrow): Share query execution across tables and streams, and emit progressive aggregate snapshots (#542, #543).
- fix(arrow): Support getter-only RecordBatch metadata in queries (#540).
- feat(terrain): Discover canonical same-level seams and stitch mixed-level geographic seams (#541, #544).
- feat(terrain): Add continuous terrain sweeps for rigid-body collider shapes and describe polar incidence in resident cuts (#545, #547).
- perf(terrain): Compare opportunistic worker edit batching with per-stage timing (#538).

## v5.0.0-beta.9

- feat(arrow): Add grouped aggregate accumulators, native Arrow SQL queries with relational operations, and worker-side query planning and retained tables (#514, #534, #535, #536).
- fix(arrow): Preserve retained buffers during transfer (#530).
- feat(expressions): Support explicit widths for SQL numeric casts (#529).
- feat(terrain): Add nodata-aware adaptive meshes, preserve off-grid breaklines, qualify boundary fidelity and constrained coverage, and bound continuous vertical error (#516–#519, #521, #522, #527).
- feat(terrain): Add geographic seam diagnostics and sparse LOD cuts. Qualify regional residency and edits on Pacific and Sierra data, narrow halo invalidation, and retain edited halos and prepared sources in workers (#520, #524, #528, #531–#533, #537).
- examples: Upgrade to deck.gl 10, share math.gl source resolution, add a bathymetry globe with projection morphs and terrain refinement, and restore compact community panels (#515, #523, #526).

## v5.0.0-beta.8

- Restore `@math.gl/expressions` as a standalone package for portable expressions, SQL parsing and evaluation, and optional Arrow execution (#511).
- feat(sql): Add relational SELECT parsing, OFFSET pagination, and compact diagnostics with source locations (#499, #500, #502).
- feat(arrow): Add mergeable scalar aggregates and structural column inspection helpers (#498, #503).
- feat(geometry): Add `getPoleOfInaccessibility` for polygon interior points (#507).
- feat(core): Accept probe.gl loggers for operation diagnostics (#505).
- fix(web-mercator): Center fitted bounds with padding and offset (#512).
- fix(dggs): Remove arbitrary scaling from quadkey polygons (#510).
- examples: Share deck.gl rendering across map and unfolding examples, update terrain and DGGS demos, and type shared coordinate and attribution controls (#490, #491, #496, #497, #501, #506, #508, #509).
- build(deps): Update fast-xml-parser to 5.12.0 (#487).

## v5.0.0-beta.7

- feat(arrow): Replace named columns with expressions evaluated against the original table while preserving column order, batch slice offsets, and row validity (#493).
- feat(arrow): Add schema-bound expressions, typed function prototypes, classified errors, and whole-table evaluation in workers with Turf adapters (#457, #460, #480).
- feat(arrow, SQL): Add computed expressions, scalar casts, packed and fixed-size arrays, Float16 and Uint8 support, normalized packing, RGBA and color functions, and optional numeric functions (#474–#478, #481, #482, #492).
- feat(expressions): Publish portable AST and numeric contracts, add an optional SQL parser entry point, and support row-level TRY recovery and lazy fallbacks (#467, #485, #488).
- feat(geospatial): Coordinate terrain transitions and mixed-resolution isobands, and extract tree-shakeable map entry points with explicit presets and optional geometry (#458, #479).
- fix(examples): Repair solar terminator daytime imagery and reuse shared projection surfaces and bitmap mesh adapters (#464, #472, #484, #486).
- chore(website): Standardize example styling and validate example boundaries (#494).
- docs: Clarify maps and projection responsibilities, and document SQL conformance and benchmark recovery (#483, #489).
- build: Refresh patched release, HTTP, parsing, and website dependencies and prepare merge queue validation (#459, #462, #465, #466, #470).

## v5.0.0-beta.6

- feat(geometry): Add bounded nonlinear box projection with explicit sampled enclosures and conservative inflation under a supplied global Lipschitz contract (#456).
- feat(geometry): Add engine-independent projected bitmap texture coordinates for packed CPU vertices, with explicit image bounds and texture origin (#455).
- feat(terrain): Add mixed-resolution derivative halos, incremental mixed-tile updates, topology-safe contours and isobands, dirty-window mesh and hierarchy updates, and scalable topology queries (#450, #451, #452, #453).
- feat(terrain): Add persistent terrain hierarchies, regional DEM and streaming qualification, and LOD morphs, with seam, contour, bands/update, and streaming explorer examples (#454).
- docs(tasks): Reorganize TaskRunner guidance, worker and shared-memory documentation, and migration examples (#449).

## v5.0.0-beta.5

- **Breaking:** Extract `@math.gl/core/arrow` and `@math.gl/tasks` as standalone packages. Move Arrow/GeoArrow utilities, UTF-8, and WKB/WKT from core and geospatial to the Arrow package and its capability subpaths; move task execution from `@math.gl/core/tasks` to `@math.gl/tasks`. The former packages no longer forward these exports. See the [upgrade guide](docs/upgrade-guide.md) (#447, #448).
- feat(arrow): Add optional Apache Arrow 17+ utilities and Arrow-backed GeoArrow operations, with layout, null, union, slice, buffer-ownership, and browser-bundle qualification (#447, #448).
- feat(core, geometry): Add numeric helpers, projection helpers, sample tracks, extended bounds and geometric queries, adaptive curve sampling, and parallel-transport frames. Improve numerical stability for extreme scales, vector/quaternion normalization, and cubic tangents (#432).
- feat(tasks): Support concurrent operations on initialized tasks and bidirectional worker services (#423).
- feat(terrain): Add opt-in raster-footprint clamping and support-only bilinear nodata sampling with bounded grid-node roundoff handling; add mixed-resolution contour welding and a qualified terrain mesh lab (#426, #436).
- feat(core): Restore the dedicated expressions entry point; add dependency-free UTF-8 utilities, now available at `@math.gl/core/utf8` (#429, #446, #448).
- feat(geometry): Add photometric and color lookup-table calculations (#439).
- feat(geospatial): Expose resolved projection metadata for matching external backends (#438).
- chore(web-mercator): Remove the unpublished GlobeMercatorProjection class (#440).
- fix(examples): Render the raster projection lab without lighting; correct mobile navigation, example fullscreen behavior, and compact controls (#442, #443).
- chore(examples): Standardize example packages and restore the benchmark guide (#441).
- docs: Reorganize module documentation, navigation, API references, and the developer guide; add security policy and usage guidance (#427, #430, #431, #433, #435, #437, #445).
- build: Update all Vite dependencies to 8.3.6 (#434).

## v5.0.0-beta.4

- feat(tasks): Separate initialization ownership from per-call processing payloads and add typed dispatch for multi-operation tasks, with persistent-resource and migration guidance (#420, #421).
- fix(tasks): Correct CommonJS task initialization in Node workers and support cross-origin module worker task URLs (#418, #419).
- feat(terrain): Weld contour paths across vertex tiles, qualify cross-tile contour behavior, and expose boundary diagnostics (#422, #425).
- feat(terrain): Add gradient pyramids and an interactive terrain analysis view (#424).

## v5.0.0-beta.3

- **Breaking:** Replace the legacy public worker/task API families with `TaskRunner`, typed task objects, and `initializeTaskWorker`. Remove top-level task functions, worker-utils exports, worker resource wrappers, and geospatial worker subpaths; use `@math.gl/geospatial/tasks` for provided tasks. Input copying is the default, explicit handles retain worker state, and advanced pool controls are no longer public. See [task migration](docs/modules/tasks/developer-guide/migration.md) (#411, #414).
- feat(tasks): Add global code-only `preloadTasks`, nested preload hooks, synchronous `runTaskSync` execution, and detailed task capability guidance (#417).
- fix(core): Discover MessageChannel ports in transfer lists and support copying worker output (#407, #409).
- feat(terrain): Add sampled profile and horizon visibility, radial visibility, vertex tile halos and invalidation, incremental halos, and filtered raster pyramids (#412, #413, #415, #416).
- feat(geospatial): Add reusable screen-ray unprojection (#410).
- docs: Add shared BibTeX citations and bibliography validation (#390).
- build: Upgrade to Vitest 5 and dev-tools beta.2, retain provenance while making trusted-publishing recovery and retries safe, and update joi (#405, #406, #408).

## v5.0.0-beta.2

- **Breaking:** Rename expression evaluation exports to avoid collisions at the core package root (#373).
- feat(geospatial): Preserve optional source provenance through prepared paths, polygons, nonlinear and rigid cap cuts, Mercator/Elastic paths, wrappers, spherical atlases and surface composition (#391, #392, #396, #399, #400, #401).
- feat(geospatial): Add normalizeCRSIdentifier, native batched angle/vertex-mean/parallel predicates, parameterized projection-domain adapters, and qualified full-world direct map transitions (#365, #379, #382, #387, #395).
- feat(geometry): Support application-defined subdivision error metrics; port earcut optimizations and correct projected hashing (#376, #403).
- fix(core): Preserve runtime worker imports in webpack and tree-shake unused task worker URLs from classic bundles (#371, #394).
- feat(examples): Expand chart-aware raster preparation and qualification, asynchronous proj-wasm batches, persistent UV grids and invalidation, display-space error gates, polar/nodata fixtures, periodic shared boundaries, and affine registration checks (#367, #368, #378, #380, #381, #383, #384, #385, #386, #398).
- feat(examples): Add projection-domain, Antarctica/Fiji, centered oblique Mercator, DGGS, terrain sampling and WKT/WKB workbenches, with optional NASA imagery (#366, #369, #370, #372, #374, #375, #397).
- docs: Refresh the homepage, animated maps, v5 highlights, migration guidance, and engine-agnostic execution contracts (#377, #388, #389, #393).
- ci: Split overloaded checks, run full qualification nightly, and skip paired performance comparisons for documentation-only PRs (#402, #404).

## v5.0.0-beta.1

- **Breaking:** Move tree-shakeable APIs to package and capability roots and remove superseded API subpaths. Projection catalogs and data paths remain. Earth now requires `astronomy-engine`; core exposes matrix/vector namespaces and prefixed individual operations. See the root-export migration guide.

- feat(terrain): Add height fields, regular and adaptive MARTINI/Delatin meshes, tiled and incremental snapshots, accelerated contacts and clearance queries, gradients, profiles, contours, mixed-resolution seam reconciliation and skirts (#314, #315, #319, #323, #324, #329, #331, #334, #335, #337, #339).
- feat(geospatial): Add an opt-in CRS definition resolver, coordinate utilities, triaxial sampling, packed line buffers, ellipsoidal visibility, shared cut atlases, latitude-domain cuts and TileMatrixSet validation (#312, #313, #317, #320, #327, #333, #336).
- feat(earth): Add solar terminators, evolving early-Earth terrain and imagery, place journeys, guided cameras, and future comparisons (#266, #325, #328, #330, #332, #338).
- build(deps): Update postcss-selector-parser (#316).
- Release tooling now transitions alpha versions to beta.1 explicitly; subsequent prerelease runs increment the beta number. Trusted publishing continues to use npm's beta tag.

- feat(crs): Add descriptor builders, explicit target-plane domains, opt-in execution identity, and external-engine/proj-wasm integration (#321, #326, #354, #361).
- feat(geoarrow): Add native batched Turf measurements, transforms, rhumb operations and intersection kernels, geometry streams, and projection-worker examples (#347, #349, #353, #356, #357, #360).
- feat(core): Add main-thread and pooled-worker tasks, module worker URLs, configurable WASM resources, batch preprocessing and transfer examples, and graceful worker-pool shutdown (#342, #350, #351, #358, #363).
- feat(geometry): Clip triangle meshes with attribute provenance and document raster mesh refinement/domain clipping recipes (#355, #362).
- feat(examples): Add zoom-driven globe/Mercator views, cached projection grids, module feature cards, standardized panels, module navigation, and embedded solar-terminator documentation (#344, #346, #348, #352, #359, #364).

## v5.0.0-alpha.20

- feat(geospatial): Add reusable geodesic path sampling and adaptive geodesic polyline subdivision with surface-distance limits, unrolled longitude and original-edge provenance; extend generic subdivision with constant-speed source-edge samplers.

- feat(earth): Add eclipse geometry to `@math.gl/earth/celestial`: `getDiscVisibleFraction`, `getSunVisibleFraction` and `getRingTransmission`.

- feat(earth): Add optional celestial time and frame/state primitives, share approximate starfield rotations, and document Arrow temporal interoperability.

- feat(earth): Add `getBodyAtmosphere` to `@math.gl/earth/celestial`: cited single-scattering atmosphere parameters of Venus, the Earth, Mars and the giant planets, and `getRayleighCrossSection`.

- feat(geospatial): Add reusable local reference frames, geographic heading/pitch/roll poses and velocity-aligned orientations. Extend tangent planes with radial projection, radial/normal surface inversion and packed projection with validity masks; correct three-radius tangent basis orthogonality.

- fix(projection): Implement ellipsoidal orthographic, correct Eckert VI and Equal Earth pole inverses, and repair conic, polyconic and LAEA pole boundaries. Audit unchanged definitions against native PROJ and distinguish numerical accuracy from proj4js compatibility.

- feat(geospatial): Add the unified MapEngine API, renderer-neutral feature preparation, inset layouts, geographic picking, discontinuous maps, Elastic maps, and prepared projection transitions (#271, #272, #279, #286, #294, #296, #297, #300, #301, #305, #307).
- feat(geometry): Add hinge trees and geography-aware unfolding maps, including reusable myriahedral presets (#268, #274, #275).
- feat(geospatial): Add qualified ellipsoid metrics, rhumb paths, geographic seam topology, complete global ellipsoidal intersections, elliptic revolution geodesics, triaxial trajectories, exact geodesic edge areas and polygon accumulation (#278, #280, #281, #287, #298, #308, #310).
- fix(geospatial): Qualify nearest surface points, local frames and grazing contacts; freeze geometry caches and add packed frame transforms, optional ellipsoid frames, OBB quaternion operations and GeographicLib baselines (#273, #302, #304, #309).
- feat(geoarrow): Expose dimension inference utilities (#303).
- feat(examples): Add animated DGGS myriahedral views, community controls, responsive map layouts and improved example structure (#276, #288, #289, #311).
- fix: Resolve findings from landed PR reviews (#295).
- build: Update Node to 24.22.1, parallelize CI, and update zod, fast-uri, body-parser and undici (#282, #285, #290, #291, #292, #299).

## v5.0.0-alpha.19

- Consolidate implementations into core, geometry, geospatial, earth, and dggs packages. Remove the standalone leaf packages and migrate their APIs, assets, and nested exports to grouped subpaths; retain the web-mercator package.

- feat(packaging): Add grouped subpaths for core, geometry, geospatial, and Earth APIs; remove the unscoped `math.gl` workspace package and keep its former core APIs in `@math.gl/core`.

- feat(geospatial): Support variable-width TileMatrix rows (#259).
- feat(tectonics): Add a searchable ancient geographic feature catalogue, provenance-aware paleogeographic geometry contracts, and a deep-time planetary history and mass extinction explorer (#256, #257, #258).
- build: Vendor expression parser and timezone dependencies; migrate benchmarks to probe.gl 5 subpaths (#261, #263).
- docs: Clarify unsupported discontinuous map layouts and restore the external projection wrapper guide (#262, #267).
- build(deps): Update launch-editor (#264).

## v5.0.0-alpha.18

- Republish current master with the CRSDescriptor, projection rendering bounds fixes, per-axis tile matrix resolution, and refined ray-hit traversal from PRs #251–#254. No source changes since alpha.17.

## v5.0.0-alpha.17

- feat(geospatial): support per-axis tile matrix resolution (#253)
- feat(spatial-index): refine accepted ray hits during traversal (#254)
- fix(projection): contain rendering bounds and stabilize normalization (#252)
- feat(projection): Add CRSDescriptor (#251)

## v5.0.0-alpha.16

- feat(geoarrow): Add borrowed batch iteration, row views, and chunk-preserving column assembly without allocating typed arrays.
- Remove deprecated `_Polygon`, `WINDING`, `INTERSECTION`, and `WebMercatorViewport.getLocationAtPoint()` APIs; retain the Web Mercator default export.

- feat(geometry): Add prism and ring geometries and capped torus segments (#250).
- feat(projection): Analyze complete CRS transform pipelines (#249).
- feat(projection): Separate the analysis ground metric ellipsoid (#248).
- docs: Add LLM-friendly developer support (#246).

## v5.0.0-alpha.15

- feat(geospatial): Add lightweight tile matrix utilities, package boundary validation, and API documentation (#244).

## v5.0.0-alpha.14

- feat(projection): Clarify projection factory APIs and add a minimal Web Mercator engine (#242).
- feat(culling): Add dependency-free 2D oriented-box intersection queries (#241).
- feat(geometry-utils): Add packed vertex attribute interpolation from subdivision provenance (#240).
- feat(polygon): Add source-edge mesh refinement (#239).
- feat(examples): Add global and Alpine glaciation explorers, landed Krapp masks, and Snowball Earth chapters with ice visualization (#231, #233, #237).
- feat(examples): Use NASA Blue Marble basemaps in geographic examples (#236).
- docs: Reorganize documentation and refine module guides (#238).

## v5.0.0-alpha.13

- feat(geoarrow): Expose `materializeGeoArrowRows` for runtime adapters and preserve empty points encoded with non-finite or null ordinates.
- fix(geoarrow): Rebuild empty point rows and preserve empty MultiPoint members through WKB/WKT serialization.

- perf(projection): Make the configurable and lazy engines lean by default; register regional named datums through `datumCatalogs` and `@math.gl/geospatial/projection/datums`. WGS84/NAD83 remain built in; the `Projection` wrapper retains the full catalogue for compatibility.

- feat(curves, geometry): Add parametric curves, arc-length sampling, torus, lathe and sampled surfaces (#208, #227).
- feat(geometry-utils, spatial-index): Add mesh processing and experimental static spatial indexes (#211, #223).
- feat(geospatial, culling): Add geographic tile queries, globe occlusion, ray and closest-point queries (#198, #210, #213).
- feat(core, projection): Share local frames, add domain/factor analysis and strided bulk buffers, and expand deformation and worker qualification (#193, #195, #199, #201, #204, #205).
- fix(projection): Preserve registered datums over legacy aliases and separate reusable engines (#225, #230).
- feat(geoid): Accept decoded grids without Arrow dependencies (#235).
- feat(sun): Add altitude-aware spectral cloud lighting for dawn and dusk (#191).
- feat(examples): Add interactive module workshops, globe data exports and streaming deep-time tectonic snapshots (#194, #197, #200, #202, #203, #206, #207, #209, #212, #215, #228).
- fix(examples): Correct tectonic streaming deadlines and pose progress (#229).
- docs: Complete sun references, organize navigation and restore prerelease history (#221, #232, #234).
- build: Update dependencies and reduce CI queueing and benchmark time (#196, #214, #216, #217, #218, #219, #220, #222).

## v5.0.0-alpha.12

- feat(core): Share qualified spheroid conversion kernels (#190)
- feat(sun): Add optional bright-star catalog, long-term motion and deck.gl data helpers (#189)
- feat(sun): Add shared sky snapshots, daylight Moon visibility and globe coordinates (#188)
- fix(projection): Qualify spheroid inverse boundaries and allocation costs (#187)
- feat(sun): Add sunlight color, intensity, and cloud-aware skylight (#183)
- feat(sun): Add planet sky data and twilight visibility (#186)
- perf(projection): Reuse grid scratch and expand batch qualification (#185)
- feat(sun): Add moon lighting and star-field orientation (#184)
- feat(geospatial): Prepare ellipsoid and projection convergence (#182)
- perf(projection): Accelerate kinematic Helmert coordinate buffers (#181)
- perf(projection): Accelerate static Helmert coordinate buffers (#180)
- feat(proj4): Select reviewed coordinate operations (#179)
- perf(projection): Specialize numeric batches and reuse bulk scratch (#178)
- feat(proj4): Add caller-owned scalar outputs (#177)
- perf(projection): Reduce grid and coordinate allocations (#176)
- chore: Rename projection module and standardize SPDX source headers (#175)
- feat(polygon): Refine projected triangle meshes with attribute provenance (#167)
- feat(polygon): Add adaptive polyline subdivision through coordinate transforms (#166)
- feat(proj4): Propagate coordinate epochs with prepared velocity models (#174)
- perf(proj4): Reduce mixed-epoch allocations and benchmark pipelines (#173)
- feat(proj4): Add coordinate epochs and kinematic Helmert (tranche 12C1) (#172)
- feat(proj4): Complete typed pipeline operators (tranche 12B3) (#171)

## v5.0.0-alpha.11

- feat(proj4): Support vertical GeoTIFF geoid grids (#165)
- feat(proj4): Compose typed operation pipelines (tranche 12B2) (#168)
- feat(proj4): Rename the configurable alpha API to `ProjectionEngine` and focus
  documentation on using the math.gl projection engine (#169)

## v5.0.0-alpha.10

- feat(proj4): Add experimental TypeScript engine and parity roadmap (#142)
- feat(proj4): Add parity inventory and common projection plugins (#143)
- feat(proj4): Integrate CRS and datum transforms (tranches 3–4) (#144)
- feat(proj4): Add projection catalogue (tranche 5) (#145)
- build(deps): Bump undici from 6.28.0 to 6.29.0 (#146)
- feat(proj4): Add horizontal datum grids (tranche 6) (#147)
- feat(proj4): Add typed-array batches and benchmarks (tranche 7) (#148)
- fix(proj4): Correct parity audit normalization errors (#149)
- feat(proj4): Expand structured CRS support and add native engine guide (#150)
- feat(website): Distinguish next release docs and validate both builds (#151)
- feat(proj4): Close corpus axis gaps and add lazy plugin entry points (#152)
- build(deps): Bump joi from 17.13.6 to 17.13.8 (#153)
- feat(proj4): Qualify named projections and real grids against native PROJ (#154)
- feat(proj4): Complete native accuracy and release qualification (#155)
- feat(proj4): Make TypeScript Projection the default with lazy loading and live benchmarks (#156)
- fix(website): Resolve CRS subpaths from source in clean builds (#157)
- feat(timezone): Add module with lazy geographic lookup (#158)
- feat(proj4): Strengthen benchmarks and compile transform constants (#159)
- feat(proj4): Add projection-specific batch kernels (tranche 10) (#160)
- feat(proj4): Qualify accuracy domains and refine numerical kernels (tranche 11) (#161)
- feat(timezone): Add local calendar and timezone transition utilities (#162)
- ci: Shorten PR browser qualification without reducing coverage (#163)
- feat(proj4): Add explicit vertical-grid height transformations (#164)

## v5.0.0-alpha.9

- feat(dggs): Add antimeridian boundary unwrapping helper (#137)
- feat(wkb): Preserve WKT dimensions in collections (#138)
- build: Update release tooling and development dependencies

## v5.0.0-alpha.8

- feat(dggs): Add antimeridian boundary unwrapping helper (#137)
- feat(wkb): Preserve WKT dimensions in collections (#138)

## v5.0.0-alpha.7

- chore: Bump workspace package versions; no additional source changes.

## v5.0.0-alpha.6

- feat(dggs): Add validated S2 hierarchy navigation and conservative geographic bounds (#136)
- chore: Prepare the website for Docusaurus v4 and publish `master` documentation under `next`
- build(deps): Update `fast-uri` and `postcss-selector-parser`

## v5.0.0-alpha.5

- chore: use npm trusted publishing (#130)

## v5.0.0-alpha.4

- feat(geoarrow): Add final-target WKB decode options, dimension inference, and count-only WKB
  traversal (#127)
- perf(geoarrow): Remove row materialization and per-coordinate arrays from decode, mixed-union
  conversion, and GeometryCollection paths (#127)
- fix(geoarrow): Preserve serialized chunk boundaries and emit Arrow-compatible dense-union nulls
  (#127)

## v5.0.0-alpha.3

- feat(geoarrow): Add loaders-first buffer kernels, mixed-union handling, and optional subpaths (#126)
- fix(geoarrow): Correct nested row attribution, dimension conversion, union demotion, and offset
  safety
- fix(wkb): Support per-geometry dimensions and nested mixed-dimension writing

## v5.0.0-alpha.2

- feat(wkb): Add direct buffer traversal and builder (#123)
- feat(wkb): Add dependency-free WKB, EWKB, and WKT geometry codecs and move format parsing out of
  GeoArrow (#120)
- feat(core): Add convenience methods to `Quaternion` and `Matrix4` (#54)
- feat(geoarrow): Add runtime-independent physical descriptors, columnar kernels, codecs, builder,
  polygon tessellation, and worker-transfer support (#119)
- feat(dggs): Consolidate lightweight grid adapters and cell detection in `@math.gl/dggs` (#59)

## v5.0.0-alpha.1

- chore: Improve coverage reporting (#118)
- feat: Use lowercase string literals for public API constants (#116)
- feat(proj): Add lightweight EPSG3857 utilities (#117)
- feat(crs): Add spatial reference descriptors (#115)
- feat(proj4): Add CRS compatibility utilities (#114)
- fix(crs): Reject malformed quoted values (#113)

## v4.2.0-alpha.6

- feat(crs): Add spatial reference descriptors (#115)
- feat(proj): Add lightweight EPSG3857 utilities (#117)
- feat: Use string literal API constants (#116)
- chore: Improve coverage reporting

## v4.2.0-alpha.5

- feat(crs): Add WKT and PROJ syntax codecs (#112)

## v4.2.0-alpha.4

- fix(geospatial): Extend makeOBBFromRegion with validation, custom ellipsoids, units, affine transforms, and edge-case handling (#111)
- chore(website): Align Docusaurus with the Yarn workspace (#110)
- feat: Add geometry-utils module (#109)
- feat(culling, geometry): Add glTF shape geometry and culling (#100)
- feat(crs): Modernize proj4 and extract standards-based CRS definitions (#102)
- chore(test): Migrate to native Vitest (#107)
- chore(website): Upgrade Docusaurus (#106)
- chore: Upgrade dev-tools (#104)
- chore: Upgrade to Yarn 4.18 (#98)
- fix(core): Correct Euler quaternion rotation order (#97)
- chore: Fix TypeScript 6 deprecations (#75)
- feat(core): Export the MathArray, Matrix, and Vector base classes (#53)
- chore: Migrate linting to Biome (#95)
- docs: Refresh README badges (#96)
- feat(types): Add support for Float16Array (#72)
- fix(geospatial): Finish makeOBBFromRegion support (#44)
- fix(docs): Correct documented angle units (#62)
- feat(expressions): Add function registry and DGGS playground (#94)
- feat(expressions): Add stable expression parser module (#92)
- chore: Upgrade to TypeScript 6 (#74)
- chore: Update dev tooling and Corepack configuration (#73)
- build(deps-dev): Bump Vite from 5.4.11 to 5.4.12 (#48)
- chore: Move CI to Ubuntu 22.04 (#55)

## v4.2.0-alpha.3

- chore: Fix CI release action (#47)

## v4.2.0-alpha.2

- chore: Fix CI workflows (#46)
- build(deps): bump nanoid from 3.3.7 to 3.3.8 (#39)

## v4.2.0-alpha.1

- feat(geospatial): Add makeOBBFromRegion() (#43) (Co-authored-by: Raimund Schnürer <raimund.schnurer@epfl.ch>)
- chore: Bump lerna to 4.2.0-alpha.0. Fix CI. Modernize dependencies. (#41)
- build(deps): bump vite from 4.5.3 to 4.5.5 (#34)
- chore: Fix website build (#33)

## v4.1.0

- Website home page pass
- Bump dev-tools
- Try fix website publish
- Create website.yml
- build(deps): bump semver from 5.7.1 to 5.7.2 (#31)
- build(deps): bump word-wrap from 1.2.3 to 1.2.5 (#30)
- build(deps-dev): bump webpack from 4.46.0 to 5.94.0 (#29)

## v4.1.0-alpha.9

- chore: switch to @vis.gl/dev-tools and CI release
- feat(types): Sized numeric arrays (#16)

## v4.1.0-alpha.3
## v4.1.0-alpha.2

- chore: bump to ocular-dev-tools@2.0.0-alpha.34
- chore: Licenses (#15)
- chore: Clean up types (#14)

## v4.1.0-alpha.1

- feat: Add sized array types (#11)
- feat(types): Add bounds types (#12)
- chore: Add SPDX license headers (#10)
- Remove legacy viewport-mercator-project module (#9)
- Restore browser test (#8)
- fix(dggs-s2): Replace long module with bigint (#6)
- fix(types): isTypedArray now performs type narrowing (#3)
- chore: github test workflow (#4)
- chore: Move to yarn@4.3.1, node@20.15.1, ocular-dev-tools@alpha.33 (#2)
- chore: Remove dependency on long
- chore: Remove dependency on long

## v4.0.1

- chore: Bump probe.gl (#8)
- chore: Fix publint warnings (#14)
- fix: Return type of `rotate` in `Matrix3` (#13)
- Upgrade ocular-dev-tools (#17)

## v4.0.0

- docs: Update docs for 4.0 (#7)

## v4.0.0-beta.1

- chore: Remove gl-matrix import (#6)
- chore: Rename DGGS modules (#5)
- chore: Node 18 (#3)

## 4.0.0-alpha.4

- fix(4.0) add exports field to ES module package.json (#335)

## 4.0.0-alpha.3

- fix(core): Fix gl-matrix imports (#334)

## 4.0.0-alpha.2

- chore(core): Fork gl-matrix (#333)
- chore: Bump dev tools (#316)

## 4.0.0-alpha.1

- chore: Bump lerna.json to 4.0.0-alpha.0
- chore: switch to pure ES module (v4.0) (#315)

## 3.6.3

- [web-mercator] Fix reverse top/bottom padding in fitBounds (#302)

## 3.6.2

- Remove enum exports (#298)

## 3.6.1

- [web-mercator] Add unitsPerMeter util (#296)
- [web-mercator] Account for elevation and offset when calculating far z (#295)

## 3.6.0

## 3.6.0-alpha.8

- Fix Matrix4.transform type (#294)

## 3.6.0-alpha.7

- [sun] Fix position calculation (#293)

## 3.6.0-alpha.6

- lint (#292)
- [polygon] utility functions accept typed array inputs (#291)

## 3.6.0-alpha.5

- Fix core type errors (#286)
- Fix type errors in common (#285)

## 3.6.0-alpha.4

- Fix core package types entry point (#283)

## 3.6.0-alpha.3

- Fix Matrix4.lookAt types (#281)

## 3.6.0-alpha.2

- (HEAD -> master, origin/master, origin/HEAD) chore(core): lint (#280)
- Remove duplicate types (#279)
- chore(polygon): improve typings (#278)
- Add typing for gl-matrix (#277)
- chore: convert core module to typescript (#260)

## 3.6.0-alpha.1

- chore: Import '@math.gl/core' instead of 'math.gl' (#258)
- chore: Add ts build (#257)
- chore: Move polygon module to .ts (#256)
- Bump url-parse from 1.5.1 to 1.5.3 (#254)
- chore: Move .d.ts files to .ts (#255)

## 3.5.6

- Pin gl-matrix to ~3.3.0 (#253)
- fix(core): Euler.getQuaternion never use rotation order (#251)

## 3.5.5

- [fix] Improve web mercator viewport normalization (#250)

## v3.5.4

- [fix] BoundingSphere.distanceTo (#248)
- [fix] makeOrientedBoundingBoxFromPoints crash (#247)
- [fix] makeBoundingSphereFromPoints inconsistent result (#246)

## v3.5.3

- Export altitudeToFovy & fovyToAltitude (#244)

## v3.5.2

- chore: bump probe.gl (#243)
- chore: 3.5 docs (#242)
- Fix typo (#241)

## v3.5.1

- Extend web mercator viewport to support fovy parameter (#240)

# v3.5.0-beta.1

- chore: Bump ocular@1.0.0-alpha.7 (#238)
- viewport-mercator-project@7.0.3
- WebMercatorViewport supports camera meter offset (#235)
- chore: Use babel-register to run tests and bench (#236)
- feat(culling): Add BoundingVolume interface (#227)
- chore(polygon): Move earcut test data (#234)
- Add tests and types for Polygon & earcut (#224)
- feat(culling): Addd transforms to bounding boxes (#231)
- chore: Add back CI versions, fix CI target (#233)
- chore: Fix CI coverage (#232)
- Bounding box transforms (#226)
- chore: Upgrade node CI versions to 12, 14, 16 (#222)
- chore: upgrade ocular (#221)

# v3.5.0-alpha.1

- Add earcut (#219)
- Faster polygon area (#218)
- Drop es6 entry points (#217)
- Update build targets (#215)
- Add a more detailed type definition for `getLocationAtPoint()`. (#201)
- Bounding Box From Points - Fix for scaling method (#206)
- ESLint fix in math-utils.js file (#207)
- Handle missing log2 in IE 11 (#204)
- [viewport-mercator-project] v7.0.2
- [viewport-mercator-project] re-export typescript types (#198)
- Fixes matrix4 decompose return types (#199)
- Fix lookat types (#197)
- documentation pass
- Transformation docs (#196)

## v3.4.1 - Jan 7, 2020

- chore: bump babel/runtime version to fix mjs issue (#193)
- chore: Cleanup READMEs and eslint defs (#192)
- feat: geoid module (#191)

## v3.4.0-alpha.1 - Dec 14, 2020

- [Polygon] Add support for flat arrays for polygons (#186)

## v3.3.2 - Dec 1, 2020

- [Perf] replace concat to improve cutPolygonByGrid performance (#182)

## v3.3.1 - Nov 15, 2020

- improve polygon subdivision precision (#180)

## v3.3.0 - Oct 9, 2020

## v3.3.0-beta.2 - Oct 7, 2020

- culling: construct obb from quaternion based obb (#172)
- culling: enhance quanternion based methods (#173)

## v3.3.0-beta.1 - Sep 26, 2020

- [Polygon] safety check in edge cases (#169)
- Bind project/unproject functions in Proj4Projection (#165)

## v3.3.0-alpha.2 - Aug 25, 2020

- Proj updates (#163)

## v3.3.0-alpha.1 - Aug 14, 2020

- proj4: new module for coordinate system conversion (#161)
- Bump elliptic from 6.5.1 to 6.5.3 (#160)
- Bump lodash from 4.17.15 to 4.17.19 (#159)

## v3.2.2 - July 7, 2020

- Update SegmentVisitor in polygon.d.ts

## v3.2.1 - June 18, 2020

- Upgrade dependencies

## v3.2.0 - June 18, 2020

## v3.2.0-alpha.5 - June 12, 2020

- [polygon] Fix edgeType bug (#152)

## v3.2.0-alpha.4 - June 12, 2020

- cutPolygonByGrid: add option to generate edge type flags (#151)

## v3.2.0-alpha.3 - May 14, 2020

- [web-mercator] Add getBounds utility (#146)
- Fix the bounds type for FitBoundsOptions (#149)
- fix build script (#148)
- Refactor WebMercatorViewport (#145)
- Clean up bounding volume classes and docs (#144)
- Fix web mercator projection far plane at high pitch (#142)
- Restore default export of @math.gl/geospatial/web-mercator (#141)

## v3.2.0-alpha.2 - Apr 12, 2020

- Add typescript definitions for the polygon module (#140)
- [polygon] utils for geometries crossing the 180th meridian (#139)
- Add subdivision utilities to polygon module (#136)
- Add polygon module (#131)

## v3.2.0-alpha.1 - Mar 23, 2020

- typescript: tooling and initial type definitions (#132)
- typescript: Prep diff, makes JavaScript code typescript compatible (#129)
- web-mercator: typescript fixes (#128)
- typescript: linter fixes (#127)
- "soft" typescript checking of core module (#83)

## v3.1.5 - May 11, 2020

- Remove TypeScript definitions (#148)

## v3.1.4 - May 7, 2020

- Fix web mercator projection far plane at high pitch (#142)

## v3.1.3 - Jan 2, 2020

- [Fix] getFlyToDuration returns NaN when transitioning to same viewport center (#125)

## v3.1.2 - Dec 20, 2019

- Fix various culling issues (#124)

## v3.1.1 - Dec 16, 2019

- fix dependencies (#122)

## v3.1.0 - Dec 16, 2019

- fix equals (#120)

## v3.1.0-alpha.1 - Nov 4, 2019

- Rename viewport-mercator-project to @math.gl/geospatial/web-mercator (#116)
- [viewport-mercator-project] use zoom-independent world space (#118)
- Add sun module (#114)
- Port sun calculations from deck (#111)
- Fixes for 3D tiles (#112)


## v3.0.0 - Sep 13, 2019

## v3.0.0-beta.3 - Aug 26, 2019

- Add getRotation return a Matrix3 object (#95)

## v3.0.0-beta.2 - Jul 24, 2019

- @math.gl/geometry/culling: Frustum classes to enable CullingVolume tests (#91)
- @math.gl/geometry/culling: AxisAlignedBoundingBox (#86)

## v3.0.0-beta.1 - Jul 1, 2019

## v3.0.0-alpha.6 - Jun 27, 2019

- add isWGS84 (#85)

## v3.0.0-alpha.5 - Jun 26, 2019

- fix cartesianToCartographic (#84)

## v3.0.0-alpha.4 - Jun 22, 2019

## v3.0.0-alpha.3 - Jun 11, 2019

## v3.0.0-alpha.2 - Jun 11, 2019

## v3.0.0-alpha.1 - Jun 11, 2019

- @math.gl/geometry/culling (#71)
- core: Matrix/Vector API alignment and performance tuning (#74)
- core: `transform` API overhaul (#72)
- Update docs and license (#70)
- @math.gl/geospatial: new module, initial commit (#66)
- Bump ocular-dev-tools to publish LICENSE (#68)
- Matrix4: Passes three.js test suite (#62)
- core: prep for geospatial (#65)
- Perf: Array base-class initialization perf improvements (#64)
- New methods: `Matrix.setColumn`/`getColumn` (#57)
- Monorepo dev setup (#55)


## v2.3.2 - May 30, 2019

- Readme hotfix (#49)
- Add scale factor support to Matrix3 and Matrix4 (#44)
- Implement matrix3 (#41)


## v2.3.0 - Jan 29, 2019

## v2.3.0-beta.2 - Jan 24, 2019

- Test coordinate transforms between poses (#39)
- Decouple Quaternion from Euler to optimize tree-shaking (#38)
- Use ocular-dev-tools instead of local dev scripts. (#37)- 

## v2.3.0-beta.1 - Jan 11, 2019

- Quaternion multiplication: b would be undefined (#35)
- Support quaternion to euler conversion (#31)
- Migrate to original gl-matrix package (#34)

## v2.2.0 - Sep 20, 2018 

- Use `@babel/runtime`
- Use babel 7
- FIX: `isArray` handles typed arrays correctly

## v2.1.0 - Sep 6, 2018 

- Support reconstructing Pose from serialized/deserialized props (#27)
- Fix Matrix4.setElement() when columnMajor = true.

## v2.1.0-alpha.1 - July 29, 2018

- Enable "sideEffects" in package.json to improve tree-shaking
- Delete comments in generated code
- Reuse x,y accessors in Vector

## v2.0.0 - June 25

- Rename experimental classes to use underscore (_).

## v1.2.1 - May 21, 2018

- Add `lerp` utility function

## v1.2.0 - May 4, 2018

- Add experimental Pose class

## v1.1.3 - Apr 16, 2018

- Matrix4 restore default arguments to setters 


## v1.1.2 - Apr 16, 2018

- Matrix4 fixes to regressions caused by code size reduction


## v1.1.1 - Apr 16, 2018

- Remove babel-minify to restore source maps


## v1.1.0 - Apr 16, 2018

- Upgrade to babel 7 (#19)
- Add Polygon class implementing Shoelace algorithm (#18)
- Improve error messages (#17)
- Add back Euler as experimental export
- Size reduction: Shared code moved from `Vector*` to `Vector` etc.
- Size reduction: Experimental Euler class no longer exported in index.js
- Size reduction: yarn test-size command
- Size reduction: new esnext main field, with untranspiled code.
- THREE.js Compatibility - doc and mew methods (experimental)
- THREE.js Compability - add test suites, run "unmodified" on math.gl classes


## v1.0

### 1.0.4 (Mar 2, 2018)
- FIX: github url link on npmjs.org

### 1.0.3 (Jan 17, 2018)
- FIX: Matrix4.rotateAxis
- FIX: github URL

### 1.0.2 (Jan 11, 2018)
- FIX: Vector3.len throws error
- FIX: Vector3.normalize throws error
- FIX: Vector3.dot

### 1.0.1 (Jan 9, 2018)
- FIX: missing Vector3.distance



# OLDER PRERELEASES

### v1.1.0-alpha.2
- Add back Euler as experimental export

### v1.1.0-alpha.1
- Size reduction: Shared code moved from `Vector*` to `Vector` etc.
- Size reduction: Experimental Euler class no longer exported in index.js
- Size reduction: yarn test-size command
- Size reduction: new esnext main field, with untranspiled code.

- THREE.js Compatibility - doc and mew methods (experimental)
- THREE.js Compability - add test suites, run "unmodified" on math.gl classes


## v1.0

### v1.0.0-alpha.7
- Website overhaul
- Add Uber license

### 1.0.0-alpha.6
- Matrix4 transforms
- Improved print functions
- Docs (coordinates etc)

### 1.0.0-alpha.5
- SphericalCoordinates overhaul
- Test cases

### 1.0.0-alpha.5
- Add roll/pitch/yaw getters/setters to `Euler`

### 1.0.0-alpha.4
- Vector3.rotate{X,Y,Z} now takes named arguments
- Doc overhaul
- Euler and Spherical are experimental exports

### 1.0.0-alpha.3
- Add Vector3.rotate{X,Y,Z}

### 1.0.0-alpha.2
- Docs
- Fix to Vector* add, subtract, multiply, divide
- Three-shaking test example

### 1.0.0-alpha.1
- Initial source code copy from luma.gl v4.1-alpha branch

## Unreleased package consolidation

- Consolidate Arrow, GeoArrow, and WKB integration in core/arrow; expose matrix, color, and UTF-8 core entry points. Apache Arrow remains an optional peer supplied by the application.
- Move Web Mercator into geospatial/web-mercator; organize docs and examples under the owning packages.
- Merge Arrow scale evaluation into sql/scales. Keep tasks and DGGS separate.

// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors

import assert from 'node:assert/strict';
import {mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, relative} from 'node:path';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {bundleRuntime} from '../modules/geospatial/scripts/projection/benchmark-runtime.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const directory = mkdtempSync(join(tmpdir(), 'mathgl-tree-shaking-'));
const probes = [
  ...['parseTWKB', 'writeTWKB'].map(symbol => ({
    symbol,
    packages: ['@math.gl/core/twkb'],
    forbidden: [/apache-arrow/, /arrow-integration/, /\/sql\//, /\/tasks\//],
    budget: 3200
  })),
  {
    symbol: 'projectArrowTable',
    packages: ['@math.gl/core/arrow'],
    forbidden: [/@math\.gl\/sql/, /sql\/(src|dist)\//, /arrow-integration\/geoarrow-utils\//, /vendor\/jsep/],
    budget: 240000
  },
  {
    symbol: 'bindColumnarPredicateParameters',
    packages: ['@math.gl/sql/columnar-predicate'],
    forbidden: [/apache-arrow/, /vendor\/jsep/, /predicate-expression/, /expressions\/ast\./],
    budget: 4000
  },
  {symbol: "createArrowColumns", packages: ["@math.gl/sql/arrow"], forbidden: [/sql\/(src|dist)\/scales\//], budget: 307000},
  // SQL text includes indexed spatial joins and excludes the portable predicate normalizer.
  // The SQL entry point includes fixed-width casts and relational clause binding.
  {symbol:'queryArrowSQL', packages:['@math.gl/sql/query'], forbidden:[/parse-utf8-number-exact\./,/decimal-to-binary\./,/predicate-expression/,/arrow\/(query-worker|worker)/,/sql\/src\/(math|color)\//,/geoarrow-functions\./,/loaders.gl/,/geospatial\//], budget:364500},

  ...['sweepTerrainRotatingCapsule', 'sweepTerrainRotatingSphere'].map(symbol => ({
    symbol, packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/sweep-cylinder/, /sweep-polytope/, /sweep-rotation/, /terrain\/surface\./, /triangle-bvh/],
    budget: 6000
  })),
  {symbol: 'sweepTerrainRotatingBox', packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/sweep-cylinder/, /sweep-capsule/, /terrain\/surface\./, /triangle-bvh/], budget: 8500},
  {symbol: 'sweepTerrainSphere', packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/height-field\./, /terrain\/surface\./, /triangle-bvh/, /mesh-stitch/], budget: 3300},
  {symbol: 'sweepTerrainCapsule', packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/height-field\./, /terrain\/surface\./, /triangle-bvh/, /mesh-stitch/], budget: 3900},
  {symbol: 'sweepTerrainBox', packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/sweep-cylinder/, /terrain\/surface\./, /triangle-bvh/], budget: 5500},
  {symbol: 'sweepTerrainCylinder', packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/sweep-sphere/, /sweep-capsule/, /terrain\/surface\./, /triangle-bvh/], budget: 7000},
  {symbol: 'certifyTerrainMeshCoverage', packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/height-field\./, /mesh-data\./, /continuous-mesh-error/, /cdt2d/, /martini/, /delatin/], budget: 6500},
  {symbol: 'updateTerrainValidDomainMeshRegions', packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/martini/, /delatin/, /breakline-mesh/, /continuous-mesh-error/], budget: 45000},

  {symbol: 'splitTerrainBreaklines', packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/cdt2d/, /breakline-mesh/, /valid-domain-mesh/, /height-field\./], budget: 5000},

  {symbol: 'getGeographicTerrainNeighbor', packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/height-field\./, /geographic-seam\./, /lod-select/, /mesh-stitch/], budget: 2500},
  {symbol: 'measureGeographicTerrainSeam', packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/height-field\./, /geographic\./, /lod-select/, /mesh-stitch/], budget: 5000},
  {symbol: 'boundTerrainLodScreenError', packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/lod-select/, /height-field\./, /mesh-stitch/, /geographic-lod-seams/], budget: 4500},
  {symbol: 'selectTerrainLod', packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/height-field\./, /mesh-stitch/, /geographic-seam/], budget: 5000},
  {symbol: 'discoverGeographicTerrainPoles', packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/height-field\./, /lod-seams/, /lod-stitch/, /mesh-stitch/], budget: 2500},
  {symbol: 'discoverGeographicTerrainLodSeams', packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/height-field\./, /lod-stitch/, /mesh-stitch/, /lod-select/], budget: 4500},
  {symbol: 'stitchTerrainLodCut', packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/height-field\./, /lod-select/, /lod-coordinate/, /geographic-seam/], budget: 17000},

  {symbol: 'boundTerrainMeshError', packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/cdt2d/, /martini/, /delatin/, /height-field\./, /mesh-data\./], budget: 9000},

  {symbol: 'createBreaklineTerrainMesh', packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/martini/, /delatin/, /\/surface\./], budget: 45000},

  {symbol: 'createTerrainMesh', packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/mesh-coverage/, /continuous-mesh-error/, /cdt2d/, /valid-domain-mesh/, /martini/, /delatin/], budget: 10000},
  {symbol: 'createValidDomainTerrainMesh', packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/martini/, /delatin/, /\/surface\./, /breakline-mesh/], budget: 45000},

  {symbol:'getExpressionColumns', packages:['@math.gl/sql/expressions'], forbidden:[/apache-arrow/,/arrow\//,/vendor\/jsep\/runtime/], budget:4000},
  {symbol:'columnarPredicateToExpression', packages:['@math.gl/sql/expressions'], forbidden:[/apache-arrow/,/arrow\//,/vendor\/jsep\/runtime/], budget:10000},
  {symbol:'NUMERIC_FUNCTION_DEFINITIONS', packages:['@math.gl/sql/expressions'], forbidden:[/apache-arrow/,/arrow\//,/vendor\/jsep\/runtime/], budget:5000},
  {symbol:'SIN',packages:['@math.gl/sql/math-functions'],forbidden:[/arrow\/(compiler|predicate)/,/loaders.gl/],budget:210000},
  {symbol:'COLOR_RGB',packages:['@math.gl/sql/color-functions'],forbidden:[/arrow\/(compiler|predicate)/,/loaders.gl/],budget:250000},
  {symbol:'createGeoArrowConversionFunctions',packages:['@math.gl/sql/geoarrow-functions'],forbidden:[/arrow\/(compiler|predicate)/,/loaders.gl/,/geospatial\//],budget:283500},
  {symbol: 'createTurfArrowFunction', packages: ['@math.gl/geospatial/turf-functions'], forbidden: [/\/src\/turf\.ts$/, /\/dist\/turf\.js$/, /arrow\/(compiler|predicate)/], budget: 240000},
  {symbol: 'ST_AREA', packages: ['@math.gl/geospatial/st-functions'], forbidden: [/\/src\/turf\.ts$/, /\/dist\/turf\.js$/, /arrow\/(compiler|predicate)/], budget: 240000},

  // Measured with explicit numeric, dictionary, binary and temporal CAST targets and SQL pattern operators.
  // Named scalar/binary parameter binding and expression IN syntax are part of each parser.
  // Published consumers with fixed-width list casts measure 17,927 / 20,428 / 28,797 bytes.
  {symbol: 'parseSQLSelect', packages: ['@math.gl/sql/parser'], forbidden: [/parse-sql-predicate/, /sql-predicate-schema/, /bind-sql-predicate/, /apache-arrow/, /loaders.gl/, /zod/], budget: 17950},
  // HAVING adds a predicate to the shared SELECT grammar.
  {symbol: 'parseSQLSelectStatement', packages: ['@math.gl/sql/parser'], forbidden: [/parse-sql-predicate/, /sql-predicate-schema/, /bind-sql-predicate/, /apache-arrow/, /loaders.gl/, /zod/], budget: 20700},
  {symbol: 'parseSQLQuery', packages: ['@math.gl/sql/parser'], forbidden: [/apache-arrow/, /loaders.gl/, /zod/], budget: 28850},

  {symbol: 'bindColumnarPredicateParameters', packages: ['@math.gl/sql/expressions'], forbidden: [/apache-arrow/, /arrow\//], budget: 4000},
  {symbol:'spheroidToCartesian', packages:['@math.gl/core/matrix'], forbidden:[/mat4/, /vec[234]/, /expressions/, /\/sql\//], budget:1000},
  {symbol:'vec3Normalize', packages:['@math.gl/core/matrix'], forbidden:[/mat4/, /vec2/, /expressions/, /\/sql\//], budget:500},
  // The float precision helpers are leaves: none of them pulls in the matrix or vector code.
  ...['splitFloat64Array', 'subtractOrigin', 'subtractOriginFromMatrix4', 'getFloat32Spacing', 'getOriginShift'].map(symbol => ({
    symbol, packages: ['@math.gl/core/matrix'], forbidden: [/mat4/, /vec[234]/, /expressions/, /\/sql\//], budget: 1000
  })),
  // Line networks: the builder and the route helpers load without each other, SQL, loaders.gl or turf.
  {symbol: 'buildLineNetwork', packages: ['@math.gl/geospatial/line-network'],
    forbidden: [/\/sql\//, /loaders\.gl/, /@turf\//, /line-network-routes/], budget: 11850},
  ...[['buildLineNetworkAdjacency', 480], ['getRouteEdges', 640], ['getRouteGeometry', 1100], ['getEdgeGeometry', 850], ['createLineNetworkWeights', 580]]
    .map(([symbol, budget]) => ({
      symbol, packages: ['@math.gl/geospatial/line-network'],
      forbidden: [/\/sql\//, /loaders\.gl/, /@turf\//, /build-line-network/], budget
    })),
  {symbol:'getGeohashBounds', packages:['@math.gl/dggs/geohash'], forbidden:[/h3-js/, /a5-js/, /open-location-code/, /s2-geometry/], budget:2500},
  {symbol:'getClosestPointsSegmentTriangle', packages:['@math.gl/geometry/culling'], forbidden:[/parametric/, /spatial-index/, /terrain/, /earcut/], budget:5000},
  {symbol:'getStarColor', packages:['@math.gl/earth/sun-stars'], forbidden:[/astronomy-engine/, /bright-stars/], budget:700},
  {symbol:'getGalacticAcceleration', packages:['@math.gl/earth/sun-stars'], forbidden:[/astronomy-engine/, /bright-stars/], budget:1200},
  {symbol:'getRayleighPhaseFunction', packages:['@math.gl/earth/sun'], forbidden:[/astronomy-engine/, /bright-stars/, /cloud-lighting/, /sky-brightness/], budget:350},
  {symbol:'getHenyeyGreensteinPhaseFunction', packages:['@math.gl/earth/sun'], forbidden:[/astronomy-engine/, /bright-stars/, /cloud-lighting/, /sky-brightness/], budget:550},
  {symbol:'getCornetteShanksPhaseFunction', packages:['@math.gl/earth/sun'], forbidden:[/astronomy-engine/, /bright-stars/, /cloud-lighting/, /sky-brightness/], budget:600},
  {symbol:'getApproximateErfcx', packages:['@math.gl/earth/sun'], forbidden:[/astronomy-engine/, /bright-stars/, /cloud-lighting/, /sky-brightness/], budget:300},
  {symbol:'getChapmanGrazingIncidenceFunction', packages:['@math.gl/earth/sun'], forbidden:[/astronomy-engine/, /bright-stars/, /cloud-lighting/, /sky-brightness/], budget:800},
  {symbol:'getTimezoneOffset', packages:['@math.gl/earth/timezone'], forbidden:[/astronomy-engine/, /tz-lookup/, /bright-stars/], budget:1500},
  {symbol:'parseWKB', packages:['@math.gl/core/arrow'], forbidden:[/martini/, /delatin/, /surface\./, /geometry\//, /geospatial\//, /tasks\//, /apache-arrow/], budget:4500},
  {
    symbol: 'createCRSDescriptor',
    packages: ['@math.gl/geospatial/crs'],
    forbidden: [/\/projection\//, /\/crs\/(wkt|proj-string|projjson|resolver)/, /proj-wasm/, /proj4/, /\/core\//],
    budget: 8000
  },
  {
    symbol: 'createSpatialReference',
    packages: ['@math.gl/geospatial/crs'],
    forbidden: [/\/resolver\./, /\/projection\//, /\/wkt-crs\./],
    budget: 6000
  },
  {
    // Reads WKT axes, so it may include the WKT syntax reader, but no projection engine.
    symbol: 'getCRSAuthorityAxisOrder',
    packages: ['@math.gl/geospatial/crs'],
    forbidden: [/\/resolver\./, /\/projection\//, /\/proj-string\./, /proj-wasm/, /proj4/, /\/core\//],
    budget: 14000
  },
  {
    symbol: 'createCRSResolver',
    packages: ['@math.gl/geospatial/crs'],
    forbidden: [/\/projection\//, /\/wkt-crs\./, /proj-wasm/, /\/core\//],
    budget: 8000
  },
  {
    symbol: 'HeightField',
    packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/\/geometry\//, /\/core\//, /\/projection\//, /\/ellipsoid/, /\/mesh-skirts\./],
    budget: 16000
  },
  {
    symbol: 'createTerrainSkirt',
    packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/\/geometry\//, /\/core\//, /\/projection\//, /\/height-field\./, /\/surface\./, /martini/, /delatin/],
    budget: 5000
  },
  ...['splitTerrainMesh', 'splitTerrainMeshTiles', 'updateTerrainTileCutouts', 'createTerrainCutoutSkirts'].map(symbol => ({
    symbol, packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/height-field\./, /surface\./, /triangle-bvh/, /delatin/, /martini/, /cutout-polygons\./,
      symbol !== 'createTerrainCutoutSkirts' ? /mesh-skirts\./ : /mesh-cutout\./],
    budget: symbol === 'updateTerrainTileCutouts' ? 15000 : 10000
  })),
  {
    symbol: 'prepareTerrainCutoutPolygons',
    packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/height-field\./, /surface\./, /mesh-cutout\./, /mesh-skirts\./, /delatin/, /martini/, /\/projection\//],
    budget: 6500
  },
  ...['createGeographicTerrainCutoutFrame', 'projectGeographicTerrainCutout', 'unprojectGeographicTerrainCutout'].map(symbol => ({
    symbol, packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/height-field\./, /surface\./, /triangle-bvh/, /delatin/, /martini/, /mesh-cutout\./, /mesh-skirts\./, /\/projection\//],
    budget: 4000
  })),
  {
    symbol: 'packTerrainHeightField',
    packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/\/geometry\//, /\/core\//, /\/projection\//, /\/ellipsoid/],
    budget: 12000
  },
  {
    symbol: 'HeightFieldMinMax',
    packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/\/geometry\//, /\/core\//, /\/projection\//, /\/ellipsoid/],
    budget: 8000
  },
  ...[
    ['createTerrainMesh', 'mesh', 5000],
    ['measureTerrainMeshError', 'mesh-error', 6000],
    ['getTerrainMeshEdge', 'mesh-edges', 3500]
  ].map(([symbol, entry, budget]) => ({
    symbol, packages: ['@math.gl/geospatial/terrain'], budget,
    forbidden: [/\/geometry\//, /\/core\//, /\/surface\./, /\/martini\./, /martini/, /delatin/,
      ...['mesh', 'mesh-error', 'mesh-edges'].filter(name => name !== entry).map(name => new RegExp(`/terrain/${name}\\.`))]
  })),
  ...[
    ['createTerrainGradientGrid', 'derivatives', 4500],
    ['getTerrainSlopeAspect', 'slope-aspect', 800],
    ['createTerrainSlopeAspectGrid', 'slope-aspect', 2500],
    ['sampleTerrainProfile', 'profile', 4500],
    ['createTerrainContours', 'contours', 6500]
  ].map(([symbol, entry, budget]) => ({
    symbol, packages: ['@math.gl/geospatial/terrain'], budget,
    forbidden: [/\/geometry\//, /\/core\//, /\/surface\./, /martini/, /delatin/, /\/height-field\./,
      ...['derivatives', 'slope-aspect', 'profile', 'contours'].filter(name => name !== entry).map(name => new RegExp(`/terrain/${name}\\.`))]
  })),
  ...[
    ['stitchTerrainContours', 'contour-paths', 6000],
    ['simplifyTerrainContourPaths', 'contour-simplify', 8500],
    ['measureTerrainProfile', 'profile-measure', 4500]
  ].map(([symbol, entry, budget]) => ({
    symbol, packages: ['@math.gl/geospatial/terrain'], budget,
    forbidden: [/\/geometry\//, /\/core\//, /\/surface\./, /martini/, /delatin/, /\/height-field\./, /\/contours\./, /\/profile\./,
      ...['contour-paths', 'contour-simplify', 'profile-measure'].filter(name => name !== entry).map(name => new RegExp(`/terrain/${name}\\.`))]
  })),
  {
    symbol: 'weldTerrainContourTiles',
    packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/\/geometry\//, /\/core\//, /\/surface\./, /martini/, /delatin/, /\/height-field\./, /\/contours\./, /\/contour-paths\./],
    budget: 8000
  },
  {
    symbol: 'weldTerrainMixedContourTiles',
    packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/\/geometry\//, /\/core\//, /\/surface\./, /martini/, /delatin/, /\/height-field\./, /\/contours\./, /\/contour-paths\./],
    budget: 8000
  },
  {
    symbol: 'diagnoseTerrainContourBoundaries',
    packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/\/geometry\//, /\/core\//, /\/surface\./, /martini/, /delatin/, /\/height-field\./, /\/contours\./, /\/contour-tile-weld\./, /\/contour-paths\./],
    budget: 6000
  },
  {
    symbol: 'stitchTerrainContourTiles',
    packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/\/geometry\//, /\/core\//, /\/surface\./, /martini/, /delatin/, /\/height-field\./, /\/contours\./],
    budget: 12000
  },
  {
    symbol: 'createTerrainGradientPyramid',
    packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/\/geometry\//, /\/core\//, /\/surface\./, /martini/, /delatin/, /\/height-field\./, /\/derivatives\./, /\/filtered-pyramid\./],
    budget: 4000
  },
  {
    symbol: 'getTerrainProfileVisibility',
    packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/\/geometry\//, /\/core\//, /\/surface\./, /martini/, /delatin/, /\/height-field\./, /\/profile\./, /\/profile-measure\./],
    budget: 3500
  },
  {symbol: 'createTerrainRegionalViewshed', packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/height-field\./, /profile-horizon/, /profile-viewshed/, /mixed-halo/, /triangle-bvh/], budget: 5500},
  ...['getTerrainCellMetrics', 'createTerrainDrainage'].map(symbol => ({
    symbol, packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/height-field\./, /triangle-bvh/, /martini/, /delatin/],
    budget: symbol === 'getTerrainCellMetrics' ? 900 : 3500
  })),
  {
    symbol: 'fillTerrainDepressions', packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/hydrology\./, /triangle-bvh/, /martini/, /delatin/],
    budget: 11000
  },
  {
    symbol: 'accumulateTerrainWatersheds', packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/depression-fill\./, /hydrology\./, /height-field\./, /triangle-bvh/],
    budget: 2000
  },
  {
    symbol: 'createTerrainRegionalWatersheds', packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/mesh-cutout/, /triangle-bvh/, /martini/, /delatin/, /regional-viewshed/],
    budget: 14000
  },
  ...['getTerrainProfileHorizon', 'getTerrainProfileViewshed'].map(symbol => ({
    symbol, packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/\/geometry\//, /\/core\//, /\/surface\./, /martini/, /delatin/, /\/height-field\./, /\/profile\./, /\/profile-measure\./, /\/profile-visibility\./],
    budget: 4000
  })),
  ...[
    ['reconcileTerrainVertexTiles', 'vertex-tiles', 5500],
    ['stitchTerrainMeshEdges', 'mesh-stitch', 11000]
  ].map(([symbol, entry, budget]) => ({
    symbol, packages: ['@math.gl/geospatial/terrain'], budget,
    forbidden: [/\/geometry\//, /\/core\//, /\/surface\./, /martini/, /delatin/, /\/height-field\./,
      ...['vertex-tiles', 'mesh-stitch', 'tiled', 'mesh'].filter(name => name !== entry).map(name => new RegExp(`/terrain/${name}\\.`))]
  })),
  ...['updateTerrainMixedVertexTileHalos', 'updateTerrainMixedGradientGrids', 'simplifyTerrainContourPathsTopology'].map(symbol => ({
    symbol, packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/\/geometry\//, /\/core\//, /\/surface\./, /martini/, /delatin/, /\/mesh\./],
    budget: 22000
  })),
  ...['createTerrainIsobands', 'updateTerrainMeshes', 'updateTerrainBounds', 'updateTerrainGradientPyramids'].map(symbol => ({
    symbol, packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/\/geometry\//, /\/core\//, /\/surface\./, /martini/, /delatin/, /\/contour-topology\./],
    budget: 16000
  })),
  ...['updateTerrainMeshRegions','updateTerrainMartiniMeshRegions','updateTerrainDelatinMeshRegions','updateTerrainBoundsRegions','updateTerrainGradientPyramidRegions'].map(symbol => ({
    symbol, packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/\/geometry\//, /\/core\//, /\/surface\./,
      ...(symbol === 'updateTerrainMartiniMeshRegions' ? [] : [/martini/]),
      ...(symbol === 'updateTerrainDelatinMeshRegions' ? [] : [/delatin/])],
    budget: 32000
  })),
  ...['updateTerrainPersistentBounds','updateTerrainPersistentGradients','getTerrainHierarchyNode','createTerrainLodMorph','evaluateTerrainLodMorph'].map(symbol => ({
    symbol, packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/\/geometry\//, /\/core\//, /\/surface\./, /martini/, /delatin/, /\/mesh\./,
      ...(symbol==='evaluateTerrainLodMorph'||symbol==='getTerrainHierarchyNode' ? [/\/height-field\./, /\/bounds\./, /\/gradient-pyramid\./] : [])],
    budget: symbol==='evaluateTerrainLodMorph'||symbol==='getTerrainHierarchyNode'?4000:16000
  })),
  ...['coordinateTerrainLodMorphs','createTerrainMixedIsobands'].map(symbol=>({
    symbol,packages:['@math.gl/geospatial/terrain'],
    forbidden:[/\/geometry\//,/\/core\//,/\/surface\./,/martini/,/delatin/,/\/mesh-stitch\./],budget:24000
  })),
  {
    symbol: 'createTerrainMixedVertexTileHalos',
    packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/\/geometry\//, /\/core\//, /\/surface\./, /martini/, /delatin/, /\/derivatives\./, /\/vertex-halos\./],
    budget: 16000
  },
  {
    symbol: 'createTerrainVertexTileHalos',
    packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/\/geometry\//, /\/core\//, /\/surface\./, /martini/, /delatin/, /\/height-field\./, /\/derivatives\./],
    budget: 8000
  },
  {
    symbol: 'getTerrainVertexHaloAffectedTiles',
    packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/\/geometry\//, /\/core\//, /\/surface\./, /martini/, /delatin/, /\/height-field\./, /\/vertex-halos\./, /\/vertex-tiles\./],
    budget: 2500
  },
  {
    symbol: 'updateTerrainVertexTileHalos',
    packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/\/geometry\//, /\/core\//, /\/surface\./, /martini/, /delatin/, /\/height-field\./, /\/derivatives\./],
    budget: 10000
  },
  {
    symbol: 'createTerrainFilteredPyramid',
    packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/\/geometry\//, /\/core\//, /\/surface\./, /martini/, /delatin/, /\/height-field\./, /\/bounds\./],
    budget: 3500
  },
  {
    symbol: 'createMartiniTerrainMesh',
    packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/delatin/, /\/geometry\//, /\/core\//, /\/surface\./, /\/terrain\/mesh\./, /\/terrain\/mesh-edges\./],
    budget: 16000
  },
  {
    symbol: 'createDelatinTerrainMesh',
    packages: ['@math.gl/geospatial/terrain'],
    forbidden: [/martini/, /\/geometry\//, /\/core\//, /\/surface\./, /\/terrain\/mesh-edges\./],
    budget: 24000
  },
  {
    symbol: 'Ellipsoid',
    packages: ['@math.gl/geospatial/ellipsoid'],
    forbidden: [/\/geometry\//, /\/classes\/matrix[34]\./, /\/local-frame\./,
      /\/ellipsoid-transform/, /\/vendor\//, /\/src\/projection\//, /\/dist\/projection\//],
    budget: 24000
  },
  {
    symbol: 'OrientedBoundingBox',
    packages: ['@math.gl/geometry/culling'],
    forbidden: [/\/classes\/quaternion\./, /oriented-bounding-box-quaternion\./,
      /\/compute-eigen-decomposition\./, /\/perspective.*frustum\./],
    budget: 19000
  }
];

try {
  for (const mode of ['source', 'published']) {
    for (const {symbol, packages, forbidden, budget} of probes) {
      let firstGraph;
      for (const specifier of packages) {
        const contents = `export {${symbol}} from '${specifier}';`;
        const entry = join(directory, 'consumer.ts');
        const outfile = join(directory, 'consumer.mjs');
        writeFileSync(entry, contents);
        const result = mode === 'source'
          ? await bundleRuntime(root, relative(root, entry), outfile)
          : await build({
            stdin: {contents, resolveDir: root},
            outfile, bundle: true, metafile: true, format: 'esm', platform: 'browser',
            target: 'es2020', minify: true, legalComments: 'none', logLevel: 'silent'
          });
        const graph = Object.entries(Object.values(result.metafile.outputs)[0].inputs)
          .filter(([, value]) => value.bytesInOutput > 0)
          .map(([path]) => path.replaceAll('\\', '/')).sort();
        for (const pattern of forbidden) {
          assert(graph.every(path => !pattern.test(path)), `${mode} ${specifier}: retained ${pattern}`);
        }
        if (firstGraph) assert.deepEqual(graph, firstGraph, `${symbol}: root and subpath differ`);
        firstGraph = graph;
        // Source builds preserve readable names; enforce byte budgets on the published consumer.
        if (mode === 'published') {
          const bytes = Buffer.byteLength(readFileSync(outfile));
          assert(bytes <= budget, `${symbol}: ${bytes} bytes exceeds ${budget}`);
          console.log(`${specifier}: ${symbol} ${bytes} minified bytes; optional dependencies absent`);
        }
      }
    }
  }
} finally {
  rmSync(directory, {recursive: true, force: true});
}

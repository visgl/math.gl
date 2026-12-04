// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors

// Descriptor-only operations for CPU geometry consumers. Keep Arrow adapters out of this entry.
export {
  getGeoArrowDimensionSize,
  type GeoArrowColumn,
  type GeoArrowDecodedGeometry
} from './arrow-integration/geoarrow-utils/types';
export {materializeGeoArrowRows} from './arrow-integration/geoarrow-utils/layout';
export {
  assertGeoArrowResourceLimits,
  type GeoArrowResourceLimitOptions
} from './arrow-integration/geoarrow-utils/kernels';
export {
  streamGeoArrow,
  type GeoArrowGeometryStream,
  type StreamGeoArrowOptions
} from './arrow-integration/geoarrow-utils/stream';

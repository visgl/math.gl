# @math.gl/geometry/arrow

Tessellate GeoArrow polygons into triangle meshes. Use `tessellateGeoArrowPolygons` for a column or `tessellateGeoArrowStream` for a stream. Both functions work without Apache Arrow when passed a typed-array `GeoArrowColumn` descriptor.
Import the descriptor type from [`@math.gl/core/geoarrow-descriptors`](../../core/arrow/geoarrow-utils/README.md#tessellate-without-the-apache-arrow-runtime).
For the builder and Apache Arrow vector adapters, use [`@math.gl/core/arrow`](../../core/arrow/README.md).

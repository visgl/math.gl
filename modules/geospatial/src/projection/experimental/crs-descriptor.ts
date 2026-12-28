// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors

import type {CRSMetadata, CRSUnit} from '../../crs';
import type {CRSResolver} from '../../crs/resolver';
import {horizontalScale, normalizeCRS} from './crs/normalize';
import {DEGREES_TO_RADIANS} from './parameters';
import {createRenderingScale} from './crs-rendering-scale';
import {validateScalarOutput, writeScalarOutput} from './scalar-output';
import type {ProjectionTransform} from './typescript-projection';
import {getCRSSignature, linearUnits} from '../../crs/crs-metadata';
import type {TypeScriptCRSInput} from './crs/spatial-reference';
import type {CRSNormalizationOptions, NormalizedCRS} from './crs/types';
import type {
  CRSBounds,
  CRSConversion,
  CRSConverter,
  CRSDescriptor,
  GetCRSOptions,
  ProjectionRenderingProfile
} from './types';
import type {
  CreateProjectionOptions,
  PreparedProjection,
  ProjectionCoordinate,
  ProjectionOutput
} from '../types';

const LINEAR_UNITS = Object.values(linearUnits);

/** Shared descriptor assembly; algorithms stay in the supplied engine's registrations. */
export async function resolveCRSDescriptor(
  engine: {createProjectionAsync(options: CreateProjectionOptions): Promise<ProjectionTransform>},
  definition: TypeScriptCRSInput,
  normalization: CRSNormalizationOptions &
    Pick<CreateProjectionOptions, 'enforceAxis'> & {resolver?: CRSResolver},
  options: GetCRSOptions = {},
  useDefinitionSignature = false,
  prepareInput?: typeof import('./crs/resolve').prepareCRSInput
): Promise<CRSDescriptor> {
  // Lazy imports yield control. Capture caller-owned JSON metadata before loading so
  // descriptor metadata and compiled conversions describe the same definition.
  const captured: TypeScriptCRSInput =
    typeof definition === 'string' ? definition : JSON.parse(JSON.stringify(definition));
  const conventions = {
    enforceAxis: normalization.enforceAxis,
    mode: normalization.mode,
    ...options,
    converters: options.converters && [...options.converters]
  };
  const input = prepareInput
    ? await prepareInput(captured, {...normalization, ...conventions})
    : captured;
  const nativeCRS = normalizeCRS(input, {...normalization, ...conventions});
  const projection = await engine.createProjectionAsync({
    ...conventions,
    from: 'WGS84',
    to: input
  });
  const profile = projection.targetProfile;
  if (!profile) throw new Error('Projection must define a rendering profile for CRS retrieval');
  // A rotated geographic child emits degrees before the engine divides by the output scale.
  const crs: NormalizedCRS = profile.geographic
    ? {...nativeCRS, kind: 'geographic', angularUnit: DEGREES_TO_RADIANS * nativeCRS.toMeter}
    : nativeCRS;
  const axis = crs.storedAxis || (conventions.enforceAxis ? crs.axis : 'enu');
  const horizontalUnit = getUnit(horizontalScale(crs), crs.kind === 'geographic');
  const heightUnit = getUnit(crs.verticalUnit, false);
  // Component names describe storage, not east/north/up. Axis enforcement can put
  // height first; geocentric XYZ always share the same linear coordinate unit.
  const units = [...axis].map(direction =>
    crs.kind !== 'geocentric' && /[ud]/.test(direction) ? heightUnit : horizontalUnit
  );
  // Derivative seam checks follow the algorithm's central meridian, independently of rendering coverage.
  const center = ((projection.targetLongitudeOrigin + crs.primeMeridian) * 180) / Math.PI;
  // Profile bounds are already in the projection's native units, including rotated degrees.
  const bounds = adaptBounds(profile, nativeCRS, axis);
  const normalizeWGS84 = createNormalization(profile.normalize);
  const renderingScale = createRenderingScale(crs, projection, axis, center);
  const sources = [...new Set(['WGS84', ...(conventions.converters || [])])];
  if (sources.some(source => typeof source !== 'string' || !source.trim()))
    throw new Error('Converter source CRS must be a nonempty string');
  const entries = await Promise.all(
    sources.map(async source => {
      if (source === 'WGS84') return [source, createConverter(projection, normalizeWGS84)] as const;
      // Direct CRS-pair conversions retain each source's datum and axis conventions.
      const [pair, geographic] = await Promise.all([
        engine.createProjectionAsync({...conventions, from: source, to: input}),
        engine.createProjectionAsync({...conventions, from: 'WGS84', to: source})
      ]);
      return [
        source,
        createConverter(pair, createSourceNormalization(geographic, normalizeWGS84))
      ] as const;
    })
  );
  const converter = Object.assign(Object.create(null), Object.fromEntries(entries));
  const metadata: CRSMetadata = {
    coordinateFrame: crs.kind,
    projection: crs.projection,
    parameters: crs.parameters,
    ellipsoid: {
      semiMajorAxis: crs.ellipsoid.semiMajorAxis,
      semiMinorAxis: crs.ellipsoid.semiMinorAxis
    },
    axis,
    xUnit: units[0],
    yUnit: units[1],
    zUnit: units[2],
    areaOfUse: crs.areaOfUse,
    lossy: crs.lossy
  };
  return {
    ...metadata,
    // Exact caller identity is sufficient under default execution conventions.
    // Additional source converters do not change the target CRS.
    signature:
      useDefinitionSignature && typeof input === 'string' && !conventions.enforceAxis && !crs.lossy
        ? input
        : getCRSSignature(metadata),
    renderingBounds: bounds,
    renderingScale,
    getRenderingScale: coordinate =>
      typeof renderingScale === 'function' ? renderingScale(coordinate) : renderingScale,
    converter
  };
}

function createConverter(projection: PreparedProjection, normalize: CRSConversion): CRSConverter {
  return {
    from: createConversion(
      projection.project.bind(projection),
      projection.projectTo.bind(projection)
    ),
    to: createConversion(
      projection.unproject.bind(projection),
      projection.unprojectTo.bind(projection)
    ),
    normalize
  };
}

/** Express destination-specific geographic normalization back in the source CRS. */
function createSourceNormalization(
  geographic: PreparedProjection,
  normalizeWGS84: CRSConversion
): CRSConversion {
  function normalize(coordinate: ProjectionCoordinate): number[];
  function normalize<T extends ProjectionOutput>(coordinate: ProjectionCoordinate, output: T): T;
  function normalize(
    coordinate: ProjectionCoordinate,
    output?: ProjectionOutput
  ): ProjectionOutput {
    if (output !== undefined) validateScalarOutput(coordinate, output, coordinate.length);
    const wgs84 = geographic.unproject(Array.from(coordinate));
    const [longitude, latitude, altitude] = wgs84;
    normalizeWGS84(wgs84, wgs84);
    if (wgs84[0] === longitude && wgs84[1] === latitude && wgs84[2] === altitude) {
      // Source -> WGS84 is needed to evaluate the target's rendering policy.
      // An unchanged point needs no reverse projection, which could perturb it.
      return output === undefined
        ? Array.from(coordinate)
        : writeScalarOutput(
            coordinate,
            output,
            {x: coordinate[0], y: coordinate[1], z: coordinate[2] ?? 0},
            coordinate.length
          );
    }
    return output === undefined ? geographic.project(wgs84) : geographic.projectTo(wgs84, output);
  }
  return normalize;
}

/** Keep the engine's output sizing and validation while supporting both storage conventions. */
function createConversion(
  allocate: PreparedProjection['project'],
  write: PreparedProjection['projectTo']
): CRSConversion {
  function convert(coordinate: ProjectionCoordinate): number[];
  function convert<T extends ProjectionOutput>(coordinate: ProjectionCoordinate, output: T): T;
  function convert(coordinate: ProjectionCoordinate, output?: ProjectionOutput): ProjectionOutput {
    return output === undefined
      ? allocate(Array.isArray(coordinate) ? coordinate : Array.from(coordinate))
      : write(coordinate, output);
  }
  return convert;
}

function createNormalization(
  normalizeDomain?: ProjectionRenderingProfile['normalize']
): CRSConversion {
  function normalize(coordinate: ProjectionCoordinate): number[];
  function normalize<T extends ProjectionOutput>(coordinate: ProjectionCoordinate, output: T): T;
  function normalize(
    coordinate: ProjectionCoordinate,
    output?: ProjectionOutput
  ): ProjectionOutput {
    const result = output ?? new Array<number>(coordinate.length);
    validateScalarOutput(coordinate, result, coordinate.length);
    const longitude = coordinate[0],
      latitude = coordinate[1],
      altitude = coordinate[2] ?? 0;
    if (
      coordinate.length < 2 ||
      !Number.isFinite(longitude) ||
      !Number.isFinite(latitude) ||
      !Number.isFinite(altitude)
    )
      throw new Error('Normalization requires finite longitude, latitude and altitude');
    const point = {x: longitude, y: latitude, z: altitude};
    normalizeDomain?.(point);
    return writeScalarOutput(coordinate, result, point, coordinate.length);
  }
  return normalize;
}

/** Convert projection-owned native envelopes into the CRS's stored units and axis order. */
function adaptBounds(
  profile: ProjectionRenderingProfile,
  crs: NormalizedCRS,
  axis: string
): CRSBounds {
  const horizontalUnit = horizontalScale(crs);
  const units = [
    horizontalUnit,
    horizontalUnit,
    crs.kind === 'geocentric' ? crs.toMeter : crs.verticalUnit
  ];
  const bounds = profile.bounds;
  const limits = [...axis].map(direction => {
    const index = /[ew]/.test(direction) ? 0 : /[ns]/.test(direction) ? 1 : 2;
    const minimum = bounds[0][index] / units[index];
    const maximum = bounds[1][index] / units[index];
    return /[wsd]/.test(direction) ? [-maximum, -minimum] : [minimum, maximum];
  });
  return [
    [limits[0][0], limits[1][0], limits[2][0]] as readonly [number, number, number],
    [limits[0][1], limits[1][1], limits[2][1]] as readonly [number, number, number]
  ];
}

/** Canonical labels and conversion factors describe the effective coordinate units. */
function getUnit(factor: number, angular: boolean): CRSUnit {
  if (angular) {
    const name =
      factor === DEGREES_TO_RADIANS
        ? 'degrees'
        : factor === 1
          ? 'radians'
          : factor === Math.PI / 200
            ? 'gradians'
            : 'custom';
    return {name, degreesPerUnit: factor / DEGREES_TO_RADIANS};
  }
  const unit = LINEAR_UNITS.find(candidate => candidate.metersPerUnit === factor);
  return {name: unit?.name || 'custom', metersPerUnit: factor};
}

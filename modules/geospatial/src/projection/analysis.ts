// math.gl
// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
// SPDX-FileComment: Original domain enforcement, numerical differentiation and cartographic factors.
import {NumericalDerivative} from './numerical-derivative';
import type {
  ProjectionContext,
  ProjectionImplementation,
  ProjectionPlugin,
  ProjectionPoint
} from './experimental/types';

/** Closed geographic rectangle in radians, without antimeridian wrapping. */
export type ProjectionDomain = {
  readonly west: number;
  readonly east: number;
  readonly south: number;
  readonly north: number;
};
/** Physical projected-axis units per input radian. No datum or CRS axis/unit stages. */
export type ProjectionJacobian = {
  dxDLongitude: number;
  dxDLatitude: number;
  dyDLongitude: number;
  dyDLatitude: number;
};
export type ProjectionFactors = ProjectionJacobian & {
  meridionalScale: number;
  parallelScale: number;
  arealScale: number;
  meridianConvergence: number;
  meridianParallelAngle: number;
  angularDistortion: number;
  maximumScale: number;
  minimumScale: number;
};
export type ProjectionAnalysisOptions = {
  projection: ProjectionPlugin;
  context: ProjectionContext;
  /** Ellipsoid used to measure ground distances, independently of the projection kernel.
   * Axes are in the kernel's physical output units. Defaults to context geometry.
   * Changes factors only; projected coordinates and raw Jacobians are unchanged.
   */
  groundEllipsoid?: Pick<ProjectionContext, 'semiMajorAxis' | 'eccentricitySquared'>;
  /** Application-qualified region, not a promise of a globally valid algorithm. */
  domain: ProjectionDomain;
  /** Central difference step in radians. Default 1e-4; stencil uses +/-2 steps. */
  step?: number;
  /** Agreement required between fourth-order stencils at step and half-step. */
  derivativeTolerance?: number;
};
export function createProjectionJacobian(): ProjectionJacobian {
  return {dxDLongitude: 0, dxDLatitude: 0, dyDLongitude: 0, dyDLatitude: 0};
}
export function createProjectionFactors(): ProjectionFactors {
  return {
    ...createProjectionJacobian(),
    meridionalScale: 0,
    parallelScale: 0,
    arealScale: 0,
    meridianConvergence: 0,
    meridianParallelAngle: 0,
    angularDistortion: 0,
    maximumScale: 0,
    minimumScale: 0
  };
}

/** Optional single-projection analysis. Allocate scratch once; reuse all method outputs.
 * false leaves outputs untouched. Plugin errors, nonfinite values, domain edges,
 * singularities and unresolved derivatives are observable failures. Recursive plugin
 * calls fail while scratch is in use; output setters can safely reenter afterwards.
 */
export class ProjectionAnalysis {
  readonly domain: ProjectionDomain;
  private readonly implementation: ProjectionImplementation;
  private readonly a: number;
  private readonly groundSemiMajorAxis: number;
  private readonly groundEs: number;
  private readonly step: number;
  private readonly tolerance: number;
  private readonly point: ProjectionPoint = {x: 0, y: 0, z: 0};
  // Internal row-major Jacobian scratch; public outputs retain named fields.
  private readonly derivative = [0, 0, 0, 0];
  private busy = false;
  private longitude = 0;
  private latitude = 0;
  private axis = 0;
  private readonly numerical = new NumericalDerivative((offset, output) => {
    if (
      !this.sample(
        this.longitude + (this.axis === 0 ? offset : 0),
        this.latitude + (this.axis === 1 ? offset : 0)
      )
    )
      return false;
    output[0] = this.point.x;
    output[1] = this.point.y;
    output[2] = 0;
    return true;
  });
  constructor(options: ProjectionAnalysisOptions) {
    const {semiMajorAxis: a} = options.context;
    const ground = options.groundEllipsoid ?? options.context;
    const {west, east, south, north} = options.domain;
    const step = options.step ?? 1e-4,
      tolerance = options.derivativeTolerance ?? 1e-6;
    if (
      !(
        [options.context, ground].every(
          ({semiMajorAxis, eccentricitySquared}) =>
            Number.isFinite(semiMajorAxis) &&
            semiMajorAxis > 0 &&
            Number.isFinite(eccentricitySquared) &&
            eccentricitySquared >= 0 &&
            eccentricitySquared < 1
        ) &&
        Number.isFinite(west) &&
        Number.isFinite(east) &&
        west < east &&
        west >= -Math.PI &&
        east <= Math.PI &&
        Number.isFinite(south) &&
        Number.isFinite(north) &&
        south < north &&
        south >= -Math.PI / 2 &&
        north <= Math.PI / 2 &&
        Number.isFinite(step) &&
        step > 0 &&
        step < 0.1 &&
        Number.isFinite(tolerance) &&
        tolerance > 0 &&
        tolerance < 1
      )
    ) {
      throw new Error('Invalid projection analysis geometry, domain or derivative options');
    }
    this.domain = Object.freeze({west, east, south, north});
    this.implementation = options.projection.create(options.context);
    if (!this.implementation.forwardInPlace || !this.implementation.inverseInPlace) {
      throw new Error('Projection analysis requires mutable horizontal projection hooks');
    }
    this.a = a;
    this.groundSemiMajorAxis = ground.semiMajorAxis;
    this.groundEs = ground.eccentricitySquared;
    this.step = step;
    this.tolerance = tolerance;
  }
  contains(longitude: number, latitude: number): boolean {
    const {west, east, south, north} = this.domain;
    return (
      Number.isFinite(longitude) &&
      Number.isFinite(latitude) &&
      longitude >= west &&
      longitude <= east &&
      latitude >= south &&
      latitude <= north
    );
  }
  projectTo(longitude: number, latitude: number, result: ProjectionPoint): boolean {
    if (this.busy || !this.contains(longitude, latitude)) return false;
    this.busy = true;
    let x: number, y: number;
    try {
      if (!this.sample(longitude, latitude)) return false;
      x = this.point.x;
      y = this.point.y;
    } finally {
      this.busy = false;
    }
    result.x = x;
    result.y = y;
    return true;
  }
  unprojectTo(x: number, y: number, result: ProjectionPoint): boolean {
    if (this.busy || !Number.isFinite(x) || !Number.isFinite(y)) return false;
    this.busy = true;
    let longitude: number, latitude: number;
    try {
      this.point.x = x;
      this.point.y = y;
      this.point.z = 0;
      try {
        this.implementation.inverseInPlace!(this.point);
      } catch {
        return false;
      }
      longitude = this.point.x;
      latitude = this.point.y;
      if (!this.contains(longitude, latitude)) return false;
    } finally {
      this.busy = false;
    }
    result.x = longitude;
    result.y = latitude;
    return true;
  }
  jacobian(longitude: number, latitude: number, result: ProjectionJacobian): boolean {
    if (!this.calculate(longitude, latitude)) return false;
    // Snapshot before writing caller-owned outputs, whose setters can reenter.
    const [xx, xy, yx, yy] = this.derivative;
    result.dxDLongitude = xx;
    result.dxDLatitude = xy;
    result.dyDLongitude = yx;
    result.dyDLatitude = yy;
    return true;
  }
  /** Write the column-major east/north derivative in projected meters per ground meter. */
  meterJacobian(longitude: number, latitude: number, result: number[]): boolean {
    return this.calculateFactors(longitude, latitude, result);
  }

  /** Write cartographic factors relative to the selected ground ellipsoid. */
  factors(longitude: number, latitude: number, result: ProjectionFactors): boolean {
    return this.calculateFactors(longitude, latitude, result);
  }

  /** Compute and validate the local ground derivative before writing either output. */
  private calculateFactors(
    longitude: number,
    latitude: number,
    result: ProjectionFactors | number[]
  ): boolean {
    if (!this.calculate(longitude, latitude)) return false;
    // Snapshot before writing caller-owned outputs, whose setters can reenter.
    const [xx, xy, yx, yy] = this.derivative;
    const a = this.groundSemiMajorAxis;
    const es = this.groundEs;
    const d = 1 - es * Math.sin(latitude) ** 2;
    const parallelRadius = (a * Math.cos(latitude)) / Math.sqrt(d);
    const meridionalRadius = (a * (1 - es)) / (d * Math.sqrt(d));
    const ex = xx / parallelRadius,
      ey = yx / parallelRadius;
    const nx = xy / meridionalRadius,
      ny = yy / meridionalRadius;
    const k = Math.hypot(ex, ey),
      h = Math.hypot(nx, ny),
      area = ex * ny - ey * nx;
    // Singular values of the local east/north map; retain a signed area determinant.
    const sum = Math.hypot(ex + ny, ey - nx),
      difference = Math.hypot(ex - ny, ey + nx);
    const maximum = (sum + difference) / 2;
    const minimum = maximum > 0 ? Math.min(maximum, Math.abs(area) / maximum) : 0;
    if (
      !(
        Number.isFinite(maximum) &&
        minimum > maximum * 1e-12 &&
        Number.isFinite(h) &&
        Number.isFinite(k)
      )
    )
      return false;
    if (Array.isArray(result)) {
      result[0] = ex;
      result[1] = ey;
      result[2] = nx;
      result[3] = ny;
      return true;
    }
    const angle = Math.atan2(Math.abs(area), Math.abs(ex * nx + ey * ny));
    const convergence = -Math.atan2(xy, yy);
    const distortion = 2 * Math.asin(Math.min(1, (maximum - minimum) / (maximum + minimum)));
    result.dxDLongitude = xx;
    result.dxDLatitude = xy;
    result.dyDLongitude = yx;
    result.dyDLatitude = yy;
    result.meridionalScale = h;
    result.parallelScale = k;
    result.arealScale = area;
    result.meridianConvergence = convergence;
    result.meridianParallelAngle = angle;
    result.angularDistortion = distortion;
    result.maximumScale = maximum;
    result.minimumScale = minimum;
    return true;
  }
  private sample(longitude: number, latitude: number): boolean {
    if (!this.contains(longitude, latitude)) return false;
    this.point.x = longitude;
    this.point.y = latitude;
    this.point.z = 0;
    try {
      this.implementation.forwardInPlace!(this.point);
    } catch {
      return false;
    }
    return Number.isFinite(this.point.x) && Number.isFinite(this.point.y);
  }
  private calculate(longitude: number, latitude: number): boolean {
    if (this.busy) return false;
    this.busy = true;
    try {
      this.longitude = longitude;
      this.latitude = latitude;
      for (let axis = 0; axis < 2; axis++) {
        this.axis = axis;
        if (!this.numerical.evaluate(this.step, this.a, this.tolerance)) return false;
        this.derivative[axis] = this.numerical.result[0];
        this.derivative[axis + 2] = this.numerical.result[1];
      }
      return true;
    } finally {
      this.busy = false;
    }
  }
}

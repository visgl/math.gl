# 🧪 Experimental solar image coordinates

Pure functions that convert between the coordinate systems of a solar image. They follow
Thompson (2006), "Coordinate systems for solar image data", A&A 449, 791, Sections 3 to 7. They
use no ephemeris: the caller gives the position of the observer, usually from the FITS header.

## Coordinate systems

- **Heliographic (Stonyhurst).** Longitude and latitude on the Sun, in degrees, and a radius in
  metres. Longitude 0 is the meridian that crosses the Sun-Earth line. Carrington longitude rotates
  with the Sun instead.
- **Heliocentric Cartesian.** Metres from the Sun centre. x points to solar west, y to solar
  north, and z to the observer. The observer is at (0, 0, D).
- **Helioprojective.** The angles (θx, θy), in arcseconds, west and north of the Sun centre as
  the observer sees them. θx = atan2(x, D − z) and θy = asin(y / d), where d is the distance from
  the observer to the point.

## SolarObserver

| Field                 | Meaning                                          | FITS keyword |
| --------------------- | ------------------------------------------------ | ------------ |
| `latitude`            | Heliographic latitude of the observer, B0, deg   | `HGLT_OBS`   |
| `longitude`           | Stonyhurst longitude of the observer, deg        | `HGLN_OBS`   |
| `distance`            | Distance from the Sun centre, metres             | `DSUN_OBS`   |
| `carringtonLongitude` | Carrington longitude of the observer, L0, deg    | `CRLN_OBS`   |

`longitude` is 0 for an Earth observer. `carringtonLongitude` is optional. Only the Carrington
functions need it, and they throw `RangeError` without it.

```ts
import {
  SOLAR_RADIUS_METERS,
  heliographicToHeliocentric,
  heliocentricToHelioprojective,
  isOnVisibleSide
} from '@math.gl/earth/celestial';

// header: a FITS header of a SUVI image
const observer = {
  latitude: header.HGLT_OBS,
  longitude: header.HGLN_OBS,
  distance: header.DSUN_OBS,
  carringtonLongitude: header.CRLN_OBS
};
const radius = header.RSUN_REF ?? SOLAR_RADIUS_METERS;

const point = heliographicToHeliocentric(-30, 20, observer, radius);
if (isOnVisibleSide(point, observer, radius)) {
  const [thetaX, thetaY] = heliocentricToHelioprojective(point, observer); // arcsec
}
```

## Functions

- `SOLAR_RADIUS_METERS` is 695 700 000 m.
- `heliographicToHeliocentric(longitude, latitude, observer, radius?)` returns [x, y, z], metres.
- `heliocentricToHeliographic(point, observer)` returns [longitude, latitude, radius]. Longitude is
  in (-180, 180]. A pole has longitude 0.
- `heliocentricToHelioprojective(point, observer)` returns [θx, θy], arcseconds.
- `helioprojectiveToHeliocentric(theta, observer, radius?)` returns the point where the line of
  sight meets the sphere, on the side nearer to the observer. It returns `null` when the ray misses.
- `isOnVisibleSide(point, observer, radius?)` is true when z ≥ R² / D. This is the exact limb of
  a sphere seen from a finite distance. It is not the plane z = 0.
- `getSolarAngularRadius(distance, radius?)` returns asin(R / D), arcseconds. It is about 959.2
  arcsec at 1 au.
- `stonyhurstToCarrington(longitude, observer)` and `carringtonToStonyhurst(longitude, observer)`
  add or remove the offset `carringtonLongitude − longitude` of the observer. Carrington longitude
  is in [0, 360).

All functions throw `RangeError` for a non-finite input, a non-positive radius, or an observer
distance that is not larger than the radius.

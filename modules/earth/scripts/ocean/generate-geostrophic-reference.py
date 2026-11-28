# math.gl
# SPDX-License-Identifier: MIT
# SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
"""Write high-precision controls for the geostrophic velocity between two casts.

This is an independent evaluation. It does not import or translate the TypeScript code.
It uses the published formula (the standard geostrophic relation of the TEOS-10 manual): velocity = (psi_B - psi_A) / (f d),
with f = 2 Omega sin(mid latitude) and d the great-circle (haversine) distance on a sphere.
Everything is evaluated in 40-digit decimal arithmetic (Python `decimal`, no numpy, no GSW).
The dynamic height anomalies are the stored `dynamicHeight` check values (casts 0 and 1)
of `seawater-reference.json`.

Usage, from the repository root:

    python3 modules/earth/scripts/ocean/generate-geostrophic-reference.py
    python3 modules/earth/scripts/ocean/generate-geostrophic-reference.py --check
"""
import json
import math
import sys
from pathlib import Path

from decimal import Decimal, getcontext

getcontext().prec = 40
DATA = Path(__file__).resolve().parents[2] / 'test/ocean/data'
OUTPUT = DATA / 'geostrophic-reference.json'
OMEGA = Decimal('7.292115e-5')
RADIUS = Decimal('6371000')


def arctan_inverse(n):
    """Return arctan(1/n) by its Taylor series."""
    x = Decimal(1) / n
    term, total, k = x, x, 0
    while abs(term) > Decimal(10) ** -45:
        k += 1
        term = -term * x * x
        total += term / (2 * k + 1)
    return total


# Machin's formula.
PI = 4 * (4 * arctan_inverse(5) - arctan_inverse(239))


def sin(x):
    term, total, k = x, x, 0
    while abs(term) > Decimal(10) ** -45:
        k += 1
        term = -term * x * x / ((2 * k) * (2 * k + 1))
        total += term
    return total


def cos(x):
    term, total, k = Decimal(1), Decimal(1), 0
    while abs(term) > Decimal(10) ** -45:
        k += 1
        term = -term * x * x / ((2 * k - 1) * (2 * k))
        total += term
    return total


def asin(x):
    """Return asin(x) for 0 <= x < 1 by Newton iteration on sin."""
    y = Decimal(math.asin(float(x)))
    for _ in range(8):
        y -= (sin(y) - x) / cos(y)
    return y


def radians(degrees):
    return degrees * PI / 180


def velocity_pair(psi_a, psi_b, pos_a, pos_b):
    """Return the velocity list, mid longitude and mid latitude for two positions."""
    lon_a, lat_a = Decimal(pos_a[0]), Decimal(pos_a[1])
    lon_b, lat_b = Decimal(pos_b[0]), Decimal(pos_b[1])
    # A difference of exactly 180 unwraps B westward, as the TypeScript Math.round rule does.
    while lon_b - lon_a >= 180:
        lon_b -= 360
    while lon_b - lon_a < -180:
        lon_b += 360
    mid_lat = (lat_a + lat_b) / 2
    mid_lon = (lon_a + lon_b) / 2
    while mid_lon > 180:
        mid_lon -= 360
    while mid_lon <= -180:
        mid_lon += 360
    d_lat, d_lon = radians(lat_b - lat_a), radians(lon_b - lon_a)
    a = sin(d_lat / 2) ** 2 + cos(radians(lat_a)) * cos(radians(lat_b)) * sin(d_lon / 2) ** 2
    distance = 2 * RADIUS * asin(a.sqrt())
    f = 2 * OMEGA * sin(radians(mid_lat))
    velocity = [(Decimal(b) - Decimal(a_)) / (f * distance) for a_, b in zip(psi_a, psi_b)]
    return velocity, mid_lon, mid_lat, distance, f


def main():
    seawater = json.loads((DATA / 'seawater-reference.json').read_text())
    casts = {row['cast']: row for row in seawater['dynamicHeight']
             if row['source'] == 'check' and row['referencePressure'] == 0}
    psi_a, psi_b = casts[0]['value'], casts[1]['value']
    length = min(len(psi_a), len(psi_b))
    psi_a, psi_b = psi_a[:length], psi_b[:length]
    controls = []
    for pos_a, pos_b in [([-30, 20], [-29, 20]), ([150, -45], [150, -44]), ([179.5, 10], [-179.5, 10])]:
        velocity, mid_lon, mid_lat, distance, f = velocity_pair(psi_a, psi_b, pos_a, pos_b)
        controls.append({'positionA': pos_a, 'positionB': pos_b,
                         'midLongitude': float(mid_lon), 'midLatitude': float(mid_lat),
                         'distance': float(distance), 'coriolis': float(f),
                         'velocity': [float(v) for v in velocity]})
    reference = {
        'source': 'Independent 40-digit decimal evaluation of velocity = (psi_B - psi_A) / (f d).',
        'dynamicHeightA': psi_a, 'dynamicHeightB': psi_b, 'controls': controls}
    text = json.dumps(reference, indent=1) + '\n'
    if '--check' in sys.argv:
        assert OUTPUT.read_text() == text, 'Stored geostrophic controls differ from the evaluation'
        print('Stored geostrophic controls match the high-precision evaluation.')
    else:
        OUTPUT.write_text(text)
        print('Wrote %s' % OUTPUT)


if __name__ == '__main__':
    main()

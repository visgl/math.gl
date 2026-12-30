# math.gl
# SPDX-License-Identifier: MIT
# SPDX-FileCopyrightText: Copyright (c) vis.gl contributors
"""Make the tide atlas of this example from the ocean tide model EOT20.

Download the data from https://doi.org/10.17882/79489 and extract `ocean_tides.zip`. Then run:

    pip install -r scripts/requirements.txt
    python scripts/prepare-data.py <folder with the NetCDF files>

The file `assets/tides.bin` is compressed with gzip. It has the length of its header (uint32), a JSON
header and the values (int16). All numbers are little-endian. The first grid is the world. For each
constituent, a grid has H·cos κ and then H·sin κ, from south to north and from west to east.
"""
import argparse
import gzip
import hashlib
import json
import struct
from pathlib import Path

import netCDF4
import numpy as np

# The first texture layer of the example must have M2 and S2.
NAMES = ['M2', 'S2', 'N2', 'K2', 'K1', 'O1', 'P1', 'Q1']
# Degrees between two nodes of the source.
STEP = 0.125
# The world has each fourth node of the source.
STRIDE = 4
# Meters for each step of a value in the file.
UNIT = 0.005
# Areas with all nodes of the source: west, south, east, north.
WINDOWS = {
    'fundy': (-71.5, 41.5, -62.5, 46.5),
    'channel': (-8, 48, 3, 53.5),
    'north-sea': (-4, 51, 10, 61),
    'patagonia': (-70, -54, -61, -40),
    'cook-strait': (170, -44, 178, -38),
    'tonkin': (105, 16.5, 111, 22.5),
    'california': (-115.5, 22, -106, 32),
}


def load(folder):
    """Return H·exp(i·κ) of each constituent in m, with NaN on land. Longitudes are 0 to 360."""
    fields, files = [], {}
    for name in NAMES:
        path = folder / f'{name}_ocean_eot20.nc'
        files[path.name] = hashlib.sha256(path.read_bytes()).hexdigest()
        with netCDF4.Dataset(path) as source:
            assert np.array_equal(source['lon'][:], np.arange(2881) * STEP)
            assert np.array_equal(source['lat'][:], np.arange(1441) * STEP - 90)
            assert source['amplitude'].units == 'cm' and source['phase'].units == 'degrees'
            amplitude = np.ma.filled(source['amplitude'][:].astype(float), np.nan) / 100
            phase = np.radians(np.ma.filled(source['phase'][:].astype(float), np.nan))
            fields.append(amplitude * np.exp(1j * phase))
    return np.stack(fields), files


def shift(values, dy, dx):
    """Move the nodes of a grid. Columns go around the Earth. A new row has zeros."""
    moved = np.roll(values, dx, axis=-1)
    result = np.zeros_like(moved)
    rows = moved.shape[-2]
    result[..., max(0, dy):rows + min(0, dy), :] = moved[..., max(0, -dy):rows - max(0, dy), :]
    return result


def get_neighbors():
    """Return the steps to the eight neighbors, with a smaller weight for the corners."""
    steps = [(dy, dx) for dy in (-1, 0, 1) for dx in (-1, 0, 1) if (dy, dx) != (0, 0)]
    return [(dy, dx, 1.0 if dy == 0 or dx == 0 else 0.5) for dy, dx in steps]


def remove_errors(fields):
    """Remove wrong values and their neighbors.

    At some nodes on a coast, S2 has amplitudes up to 31 m, or P1 is larger than K1. The equilibrium
    tide has a ratio of 0.33 between P1 and K1. Most of these nodes are in the mouths of the Amazon
    and the St. Lawrence.
    """
    amplitude = dict(zip(NAMES, np.abs(np.nan_to_num(fields))))
    wrong = (
        (amplitude['S2'] > 2)
        | (amplitude['S2'] > amplitude['M2'] + 0.5)
        | (amplitude['P1'] > 0.6 * amplitude['K1'] + 0.15)
    )
    count = int(wrong.sum())
    for _ in range(3):
        wrong = wrong | np.any([shift(wrong, dy, dx) for dy, dx, _ in get_neighbors()], axis=0)
    result = fields.copy()
    result[:, wrong] = np.nan
    return result, count


def fill(fields, passes):
    """Fill gaps with the mean of the valid neighbors. Each pass fills one more cell."""
    fields = fields.copy()
    for _ in range(passes):
        valid = np.isfinite(fields[0])
        if valid.all():
            break
        base = np.where(valid, fields, 0)
        total = sum(weight * shift(base, dy, dx) for dy, dx, weight in get_neighbors())
        weights = sum(weight * shift(valid, dy, dx) for dy, dx, weight in get_neighbors())
        new = ~valid & (weights > 0)
        fields[:, new] = total[:, new] / weights[new]
    return fields


def create_grid(name, west, south, step, fields):
    """Return a grid with the parts H·cos κ and H·sin κ. A gap has zeros."""
    parts = np.empty((2 * len(NAMES), *fields.shape[1:]))
    parts[0::2], parts[1::2] = np.nan_to_num(fields.real), np.nan_to_num(fields.imag)
    rows, columns = fields.shape[1:]
    header = dict(id=name, west=west, south=south, step=step, columns=columns, rows=rows)
    return header, np.rint(parts / UNIT).astype(np.int64)


def create_world(fields):
    """Return the coarse grid of the world, from 180° W to 180° E."""
    coarse = fill(fill(fields[:, :, :-1], 3)[:, ::STRIDE, ::STRIDE], 1)
    # The North Pole is one place, but the source has a value for each longitude.
    coarse[:, -1] = coarse[:, -1].mean(axis=-1, keepdims=True)
    half = coarse.shape[-1] // 2
    rolled = np.roll(coarse, half, axis=-1)
    return create_grid('world', -180, -90, STRIDE * STEP, np.concatenate([rolled, rolled[..., :1]], axis=-1))


def create_window(name, fields):
    """Return a fine grid. Land has values from the sea around it, so the coast has no edge."""
    west, south, east, north = WINDOWS[name]
    columns = np.arange(round(west / STEP), round(east / STEP) + 1) % 2880
    rows = np.arange(round((south + 90) / STEP), round((north + 90) / STEP) + 1)
    return create_grid(name, west, south, STEP, fill_window(fields[:, rows][:, :, columns]))


def fill_window(fields):
    """Fill all gaps of a window. Its columns do not go around the Earth."""
    border = np.full((*fields.shape[:-1], 1), np.nan)
    padded = np.concatenate([fields, border], axis=-1)
    while np.isnan(padded[0, :, :-1]).any():
        padded = fill(padded, 1)
        padded[..., -1] = np.nan
    return padded[..., :-1]


def encode(grids):
    """Return the file. Each value is the difference from its west, south and south-west neighbors."""
    header = dict(unit=UNIT, names=NAMES, grids=[grid for grid, _ in grids])
    text = json.dumps(header, separators=(',', ':')).encode()
    body = []
    for _, values in grids:
        differences = np.diff(np.diff(values, axis=1, prepend=0), axis=2, prepend=0)
        assert np.abs(differences).max() < 2**15
        body.append(differences.astype('<i2').tobytes())
    return gzip.compress(struct.pack('<I', len(text)) + text + b''.join(body), compresslevel=9, mtime=0)


def write_provenance(path, files, count, packed):
    """Write the source, the license and the changes of the atlas."""
    record = {
        'dataset': 'EOT20: a global Empirical Ocean Tide model from multi-mission satellite altimetry',
        'source': 'https://doi.org/10.17882/79489 (ocean_tides.zip)',
        'license': 'CC BY 4.0, https://creativecommons.org/licenses/by/4.0/',
        'reference': (
            'Hart-Davis, Piccioni, Dettmering, Schwatke, Passaro and Seitz (2021), '
            'Earth Syst. Sci. Data 13, 3869-3884, https://doi.org/10.5194/essd-13-3869-2021'
        ),
        'constituents': NAMES,
        'grids': (
            f'The world with {STRIDE * STEP} degrees between two nodes, '
            f'and {len(WINDOWS)} areas with {STEP} degrees'
        ),
        'preprocessing': (
            f'Changed from the source: 8 of 17 constituents; removed {count} nodes with wrong values '
            'and their neighbors, most of them in the mouths of the Amazon and the St. Lawrence; '
            'filled the nodes on the coast with the mean of their neighbors; for the world, each '
            f'{STRIDE}th node and one value at the North Pole; rounded to {UNIT * 1000:g} mm'
        ),
        'sourceSha256': files,
        'sha256': hashlib.sha256(packed).hexdigest(),
    }
    path.write_text(json.dumps(record, indent=2) + '\n', encoding='utf-8')


def main():
    """Read the source, then write the atlas and its provenance."""
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('source', type=Path)
    parser.add_argument('--output', type=Path, default=Path(__file__).resolve().parents[1] / 'assets')
    args = parser.parse_args()
    fields, files = load(args.source)
    fields, count = remove_errors(fields)
    grids = [create_world(fields), *(create_window(name, fields) for name in WINDOWS)]
    packed = encode(grids)
    (args.output / 'tides.bin').write_bytes(packed)
    write_provenance(args.output / 'tides.provenance.json', files, count, packed)
    print(f'{count} wrong nodes, {len(grids)} grids, {len(packed):,} bytes')


if __name__ == '__main__':
    main()

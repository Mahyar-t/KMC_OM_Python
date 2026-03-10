from __future__ import annotations

import math
from typing import List, Tuple


def nearest_neighbor_offsets() -> List[Tuple[int, int, int]]:
    """6 nearest neighbors on a cubic lattice."""
    return [(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)]


# def compute_num_neighbors(rcut: float) -> int:
#     """Count integer offsets within a radius, excluding (0,0,0), then add +1 (Fortran behavior)."""
#     n = 0
#     rmax = int(math.ceil(rcut))
#     for dx in range(-rmax, rmax + 1):
#         for dy in range(-rmax, rmax + 1):
#             for dz in range(-rmax, rmax + 1):
#                 dist = math.sqrt(dx * dx + dy * dy + dz * dz)
#                 if dist <= rcut and (dx != 0 or dy != 0 or dz != 0):
#                     n += 1
#     return n + 1


# def build_neighbor_offsets(rcut: float) -> List[Tuple[int, int, int, float]]:
#     """Precompute neighbor offsets (dx,dy,dz,dist) inside a sphere of radius rcut."""
#     offsets: List[Tuple[int, int, int, float]] = []
#     rmax = int(math.ceil(rcut))
#     r2cut = rcut * rcut
#     for dx in range(-rmax, rmax + 1):
#         for dy in range(-rmax, rmax + 1):
#             for dz in range(-rmax, rmax + 1):
#                 if dx == 0 and dy == 0 and dz == 0:
#                     continue
#                 dist2 = float(dx * dx + dy * dy + dz * dz)
#                 if dist2 <= r2cut:
#                     offsets.append((dx, dy, dz, math.sqrt(dist2)))
#     offsets.sort(key=lambda t: (t[3], t[0], t[1], t[2]))
#     return offsets

from __future__ import annotations

from typing import Tuple

import numpy as np
from .constants import PhysConsts
import math


def _splitmix64(x: int) -> int:
    """SplitMix64 mixer: takes uint64-like int, returns uint64-like int."""
    x = (x + 0x9E3779B97F4A7C15) & 0xFFFFFFFFFFFFFFFF
    z = x
    z = (z ^ (z >> 30)) * 0xBF58476D1CE4E5B9 & 0xFFFFFFFFFFFFFFFF
    z = (z ^ (z >> 27)) * 0x94D049BB133111EB & 0xFFFFFFFFFFFFFFFF
    z = z ^ (z >> 31)
    return z & 0xFFFFFFFFFFFFFFFF


def _u01_from_u64(u: int) -> float:
    # map uint64 -> (0,1) open interval (avoid exact 0)
    return (u + 1.0) / (2.0**64 + 2.0)


def gaussian_site_energy(
    x_box: int,
    y_box: int,
    z_box: int,
    L: int,
    mean_eV: float,
    sigma_eV: float,
    seed: int,
) -> float:
    """
    Deterministic Gaussian energy per lattice site (no stored L^3 array).

    - Same (x,y,z) always gives same energy for a given seed.
    - MPI-safe: all ranks compute identical energies.
    """
    code = int(x_box + L * (y_box + L * z_box))

    h1 = _splitmix64(seed ^ code)
    h2 = _splitmix64((seed + 0xD1B54A32D192ED03) ^ (code * 0x9E3779B97F4A7C15))

    u1 = _u01_from_u64(h1)
    u2 = _u01_from_u64(h2)

    # Box–Muller transform
    z = math.sqrt(-2.0 * math.log(u1)) * math.cos(2.0 * math.pi * u2)
    return float(mean_eV + sigma_eV * z)


# def get_energy2(
#     x: float, y: float, z: float,
#     trap_data: np.ndarray,
#     arr4: np.ndarray,
#     L: float,
#     consts: PhysConsts,
# ) -> Tuple[float, int]:
#     """
#     Energy lookup with periodic wrapping of coordinates.

#     Returns:
#       energy (eV), flag (0=trap, 2=CBM/default)
#     """
#     xpbc = x % L
#     ypbc = y % L
#     zpbc = z % L

#     code_val = int(np.rint(xpbc + ypbc * L + zpbc * L * L))

#     idx = np.searchsorted(arr4, code_val)
#     if idx >= arr4.size or arr4[idx] != code_val:
#         return consts.Ec, 2

#     tag = int(np.rint(trap_data[idx, 5]))
#     if tag in (0, 1):
#         return float(trap_data[idx, 4]), 0
#     return consts.Ec, 2

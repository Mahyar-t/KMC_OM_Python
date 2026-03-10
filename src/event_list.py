from __future__ import annotations

from typing import List, Tuple

import numpy as np

from .constants import PhysConsts
from .energy import get_energy2
from .rates import eta_r, eta_tr2


def superlist(
    x_box: int, y_box: int, z_box: int,
    offsets: List[Tuple[int, int, int, float]],
    trap_data: np.ndarray,
    arr4: np.ndarray,
    L: int,
    temperature: float,
    consts: PhysConsts,
    rng: np.random.Generator,
) -> Tuple[np.ndarray, int, float, int]:
    """
    Build event list at the current wrapped coordinate.

    Representation:
    - Input coords are wrapped: x_box,y_box,z_box in [0, L-1]
    - Output poslist stores OFFSETS (dx,dy,dz) in columns 0..2
    - Energy lookup uses wrapped neighbor coords.
    """
    coord_idx = len(offsets)
    poslist = np.zeros((2 * coord_idx, 11), dtype=np.float64)

    Ei, i_in_CBM = get_energy2(float(x_box), float(y_box), float(z_box), trap_data, arr4, float(L), consts)

    # transport half
    for idx, (dx, dy, dz, dist) in enumerate(offsets):
        poslist[idx, 0:3] = (dx, dy, dz)
        poslist[idx, 6] = dist

        xw = int((x_box + dx) % L)
        yw = int((y_box + dy) % L)
        zw = int((z_box + dz) % L)

        phi = float(rng.random() * 2.0 * consts.PI)
        Ej, j_in_CBM = get_energy2(float(xw), float(yw), float(zw), trap_data, arr4, float(L), consts)

        poslist[idx, 7] = Ej
        poslist[idx, 8] = phi
        poslist[idx, 9] = float(j_in_CBM)
        poslist[idx, 10] = eta_tr2(i_in_CBM, j_in_CBM, temperature, consts)

    # recombination half
    for idx in range(coord_idx):
        cor = coord_idx + idx
        poslist[cor, 0:3] = poslist[idx, 0:3]
        poslist[cor, 6] = poslist[idx, 6]
        poslist[cor, 7] = poslist[idx, 7]
        poslist[cor, 8] = poslist[idx, 8]
        poslist[cor, 9] = poslist[idx, 9]
        poslist[cor, 10] = eta_r(Ei, poslist[idx, 7], i_in_CBM, temperature, consts)

    return poslist, coord_idx, Ei, i_in_CBM

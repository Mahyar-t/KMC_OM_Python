from __future__ import annotations

import math
from typing import Tuple

import numpy as np

from .config import SimConfig
from .constants import PhysConsts
from .energy import gaussian_site_energy
from .neighbors import nearest_neighbor_offsets
from .pbc import wrap_with_image
from .rates import marcus_rate


def run_one_trajectory(
    cfg: SimConfig,
    consts: PhysConsts,
    L: int,
    temperature: float,
    rng: np.random.Generator,
) -> Tuple[float, float, int]:

    x0, y0, z0 = (int(cfg.start_xyz[0]), int(cfg.start_xyz[1]), int(cfg.start_xyz[2]))

    # Wrapped coords + image counters (unwrapped displacement)
    x_box, y_box, z_box = x0 % L, y0 % L, z0 % L
    ix, iy, iz = x0 // L, y0 // L, z0 // L
    x0_real, y0_real, z0_real = x_box + ix * L, y_box + iy * L, z_box + iz * L

    nn = nearest_neighbor_offsets()
    k_rec = float(cfg.k_rec) if cfg.recombination else 0.0

    t = 0.0
    steps = 0

    while True:
        if (not cfg.recombination) and (steps >= cfg.max_steps):
            break

        Ei = gaussian_site_energy(
            x_box,
            y_box,
            z_box,
            L,
            cfg.energy_mean_eV,
            cfg.energy_sigma_eV,
            cfg.energy_seed,
        )

        rates = np.empty(6, dtype=np.float64)
        for n, (dx, dy, dz) in enumerate(nn):
            xw = (x_box + dx) % L
            yw = (y_box + dy) % L
            zw = (z_box + dz) % L
            Ej = gaussian_site_energy(
                xw, yw, zw, L, cfg.energy_mean_eV, cfg.energy_sigma_eV, cfg.energy_seed
            )
            rates[n] = marcus_rate(Ej - Ei, float(temperature), consts)

        sum_hop = float(np.sum(rates))
        total_rate = sum_hop + k_rec
        if total_rate <= 0.0 or not np.isfinite(total_rate):
            break

        # waiting time
        r = float(rng.random())
        if r <= 0.0:
            r = np.finfo(np.float64).tiny
        t += -math.log(r) / total_rate

        # choose event
        u = float(rng.random()) * total_rate
        if cfg.recombination and u < k_rec:
            break
        u -= k_rec

        # choose hop proportional to rates
        cum = 0.0
        hop_idx = 0
        for i in range(6):
            cum += float(rates[i])
            if u <= cum:
                hop_idx = i
                break

        dx, dy, dz = nn[hop_idx]
        x_box, sx = wrap_with_image(x_box, dx, L)
        y_box, sy = wrap_with_image(y_box, dy, L)
        z_box, sz = wrap_with_image(z_box, dz, L)
        ix += sx
        iy += sy
        iz += sz
        steps += 1

    # unwrapped end position
    x_real = x_box + ix * L
    y_real = y_box + iy * L
    z_real = z_box + iz * L

    travel_nm = (
        math.sqrt(
            (x_real - x0_real) ** 2 + (y_real - y0_real) ** 2 + (z_real - z0_real) ** 2
        )
        * cfg.lattice_nm
    )
    return float(travel_nm), float(t), int(steps)

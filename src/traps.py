from __future__ import annotations

import numpy as np
from pathlib import Path
from typing import Tuple

from .config import SimConfig
from .constants import PhysConsts


def ensure_dirs(cfg: SimConfig) -> None:
    cfg.traps_dir.mkdir(parents=True, exist_ok=True)
    cfg.data_dir.mkdir(parents=True, exist_ok=True)
    cfg.raw_dir.mkdir(parents=True, exist_ok=True)
    cfg.v_da_file.parent.mkdir(parents=True, exist_ok=True)


def format_Nt_str(Nt_cm3: float) -> str:
    # Stable string for filenames
    return f"{Nt_cm3:.1e}".replace("+", "").replace(".", "p")


def format_T0_str(T0: float) -> str:
    return f"{T0:.0f}"


def trap_filename(L: int, Nt_str: str, T0_str: str) -> str:
    return f"traps_Gauss_L{L}_{L}_{L}_Nt{Nt_str}_Bulk_T0_{T0_str}.txt"


# def create_v_da_distribution(cfg: SimConfig, rng: np.random.Generator) -> np.ndarray:
#     """
#     If V_DA_distribution file exists, read it.
#     Otherwise generate Gaussian values, write, and return.
#     """
#     if cfg.v_da_file.exists():
#         vals = np.loadtxt(cfg.v_da_file, dtype=float)
#         if vals.size < cfg.rep_total:
#             raise ValueError(f"{cfg.v_da_file} has {vals.size} values, need {cfg.rep_total}.")
#         return vals[: cfg.rep_total].astype(np.float64)

#     vals = rng.normal(loc=cfg.V_DA_mean, scale=cfg.V_DA_std, size=cfg.rep_total).astype(np.float64)
#     cfg.v_da_file.write_text("\n".join(f"{v:.16e}" for v in vals) + "\n", encoding="utf-8")
#     return vals


def generate_traps_gaussian_bulk_for_L(
    cfg: SimConfig,
    consts: PhysConsts,
    L: int,
    Ef: float,
    Nt_str: str,
    T0_str: str,
    rng: np.random.Generator,
) -> Path:
    """
    Bulk Gaussian trap generator (Fortran parity).

    - Energies drawn from clipped Gaussian within [min(Ec,Ef), max(Ec,Ef)]
    - Positions generated as rint(rand*L) and accepted only if < L
    - Code = x + y*L + z*L*L; file sorted by code
    - Energy is written with a minus sign (matches the Fortran output)
    """
    fn = cfg.traps_dir / trap_filename(L, Nt_str, T0_str)
    if fn.exists():
        return fn

    Ec = consts.Ec
    E_min = min(Ec, Ef)
    E_max = max(Ec, Ef)
    width = E_max - E_min
    mean = 0.5 * (E_min + E_max)
    sigma = width / 6.0
    if sigma < 0.05:
        sigma = 0.05

    Nt_nm3 = cfg.Nt_cm3 * 1.0e-21
    V_total = float(L * L * L)
    nEt = int(np.rint(Nt_nm3 * V_total))
    if nEt <= 0:
        raise ValueError(f"Computed nEt={nEt} for L={L}. Check Nt_cm3.")

    # Energies
    E_traps = np.clip(mean + rng.normal(size=nEt) * sigma, E_min, E_max).astype(
        np.float64
    )

    # Positions: rint(rand*L), accept only if <L
    positions = np.empty((nEt, 3), dtype=np.int64)
    count = 0
    while count < nEt:
        batch = rng.random((min(100000, nEt - count), 3)) * float(L)
        batch = np.rint(batch)
        ok = (
            (batch[:, 0] >= 0)
            & (batch[:, 0] < L)
            & (batch[:, 1] >= 0)
            & (batch[:, 1] < L)
            & (batch[:, 2] >= 0)
            & (batch[:, 2] < L)
        )
        valid = batch[ok].astype(np.int64)
        take = min(valid.shape[0], nEt - count)
        if take > 0:
            positions[count : count + take] = valid[:take]
            count += take

    x = positions[:, 0]
    y = positions[:, 1]
    z = positions[:, 2]
    code = x + y * L + z * L * L

    trap_data = np.empty((nEt, 6), dtype=np.float64)
    trap_data[:, 0] = x.astype(np.float64)
    trap_data[:, 1] = y.astype(np.float64)
    trap_data[:, 2] = z.astype(np.float64)
    trap_data[:, 3] = code.astype(np.float64)
    trap_data[:, 4] = E_traps
    trap_data[:, 5] = 0.0

    trap_data = trap_data[np.argsort(trap_data[:, 3], kind="mergesort")]

    fn.parent.mkdir(parents=True, exist_ok=True)
    with fn.open("w", encoding="utf-8") as f:
        for row in trap_data:
            f.write(
                f"{row[0]:12.3f} {row[1]:12.3f} {row[2]:12.3f} {row[3]:12.0f} {(-1.0 * row[4]):20.12e} {row[5]:10.5f}\n"
            )
    return fn


def load_traps(fn: Path) -> Tuple[np.ndarray, np.ndarray]:
    trap_data = np.loadtxt(fn, dtype=np.float64)
    if trap_data.ndim == 1:
        trap_data = trap_data.reshape(1, -1)
    arr4 = trap_data[:, 3].astype(np.int64)
    return trap_data, arr4

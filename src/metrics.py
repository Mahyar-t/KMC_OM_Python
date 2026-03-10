from __future__ import annotations

import math
from typing import Dict

import numpy as np
from .constants import PhysConsts


def summarize_metrics(
    travel_nm: np.ndarray, time_s: np.ndarray, temperature: float, consts: PhysConsts
) -> Dict[str, float]:
    rep_total = int(travel_nm.size)

    travel_mean_nm = float(np.mean(travel_nm))
    time_mean_s = float(np.mean(time_s))

    r2_cm2 = (travel_nm * 1.0e-7) ** 2
    r2_mean = float(np.mean(r2_cm2))

    D = r2_mean / (6.0 * time_mean_s) if time_mean_s > 0 else float("nan")
    mu = (
        (consts.q * D) / (consts.Kb_joule * temperature)
        if np.isfinite(D)
        else float("nan")
    )

    # Standard errors
    if rep_total > 1:
        travel_var = float(np.sum((travel_nm - travel_mean_nm) ** 2) / (rep_total - 1))
        time_var = float(np.sum((time_s - time_mean_s) ** 2) / (rep_total - 1))
        r2_var = float(np.sum((r2_cm2 - r2_mean) ** 2) / (rep_total - 1))
    else:
        travel_var = time_var = r2_var = 0.0

    travel_se = (
        math.sqrt(travel_var) / math.sqrt(rep_total) if rep_total > 0 else float("nan")
    )
    time_se = (
        math.sqrt(time_var) / math.sqrt(rep_total) if rep_total > 0 else float("nan")
    )
    r2_se = math.sqrt(r2_var) / math.sqrt(rep_total) if rep_total > 0 else float("nan")

    # Propagate to D and mu; avoid nan explosion when r2_mean==0
    if np.isfinite(D) and r2_mean > 0.0 and time_mean_s > 0.0:
        D_se = D * math.sqrt((r2_se / r2_mean) ** 2 + (time_se / time_mean_s) ** 2)
        mu_se = mu * (D_se / D) if D != 0.0 else float("nan")
    else:
        D_se = 0.0 if (np.isfinite(D) and D == 0.0) else float("nan")
        mu_se = 0.0 if (np.isfinite(mu) and mu == 0.0) else float("nan")

    return dict(
        travel_mean_nm=travel_mean_nm,
        time_mean_ns=time_mean_s * 1.0e9,
        D_cm2_per_s=D,
        mu_cm2_per_Vs=mu,
        travel_se_nm=travel_se,
        time_se_ns=time_se * 1.0e9,
        D_se=D_se,
        mu_se=mu_se,
    )

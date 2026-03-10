from __future__ import annotations
from dataclasses import dataclass


@dataclass(frozen=True)
class PhysConsts:
    PI: float = 3.14159265359
    k_B: float = 8.617e-5  # eV/K
    q: float = 1.60217663e-19  # C
    Kb_joule: float = 1.380649e-23  # J/K
    lambda_reorg: float = 0.05  # eV
    K0_default: float = 1e12  # 360

from __future__ import annotations

import math

from .constants import PhysConsts


def marcus_new(deltaG: float, temperature: float, consts: PhysConsts) -> float:
    lkbT4 = 4.0 * consts.lambda_reorg * consts.k_B * temperature
    deltaGlambda2 = (deltaG + consts.lambda_reorg) ** 2
    return float(consts.K0_default * math.exp(-deltaGlambda2 / lkbT4))


def marcus_rate(deltaG: float, temperature: float, consts: PhysConsts) -> float:
    """
    k = K0 * exp( - (deltaG + lambda)^2 / (4 lambda kB T) )
    deltaG = Ej - Ei (final minus initial)
    """
    denom = 4.0 * consts.lambda_reorg * consts.k_B * temperature
    num = (deltaG + consts.lambda_reorg) ** 2
    return float(consts.K0_default * math.exp(-num / denom))


def hop_rate_nn(temperature: float, consts: PhysConsts) -> float:
    """Nearest-neighbor hop rate (constant in this simplified model)."""
    return marcus_new(0.0, temperature, consts)


# def marcus_new(deltaG: float, temperature: float, consts: PhysConsts) -> float:
#     """
#     Marcus-like rate used in the Fortran code.

#     Note: The Fortran code effectively uses a constant prefactor K0_new = 360.
#     """
#     lkbT4 = 4.0 * consts.lambda_reorg * consts.k_B * temperature
#     deltaGlambda2 = (deltaG + consts.lambda_reorg) ** 2
#     return float(consts.K0_default * math.exp(-deltaGlambda2 / lkbT4))


# def eta_tr2(i_in_CBM: int, j_in_CBM: int, temperature: float, consts: PhysConsts) -> float:
#     # Fortran: if both are traps (0), allow transport with Marcus_new(0,T), otherwise 0
#     if i_in_CBM == 0 and j_in_CBM == 0:
#         return marcus_new(0.0, temperature, consts)
#     return 0.0


# def eta_r(Ei: float, Efi: float, i_in_CBM: int, temperature: float, consts: PhysConsts) -> float:
#     # Fortran: if i_in_CBM == 1 -> 0 else Marcus_new(Ei-Efi,T)
#     if i_in_CBM == 1:
#         return 0.0
#     return marcus_new(Ei - Efi, temperature, consts)

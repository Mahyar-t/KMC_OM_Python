from __future__ import annotations

from typing import Tuple


def wrap_with_image(pos_box: int, dpos: int, L: int) -> Tuple[int, int]:
    """
    Apply periodic boundary conditions to a 1D coordinate while tracking box crossings.

    Returns:
      new_box: wrapped coordinate in [0, L-1]
      image_shift: integer shift (how many box lengths crossed)
    """
    q, r = divmod(pos_box + dpos, L)  # divmod handles negatives correctly
    return int(r), int(q)

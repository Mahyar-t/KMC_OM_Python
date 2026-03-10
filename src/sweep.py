from __future__ import annotations
from typing import List


def sweep_values_int(start: int, step: int, end: int) -> List[int]:
    if step == 0 or (end - start) == 0:
        return [start]
    return list(range(start, end + (1 if step > 0 else -1), step))


def sweep_values_float(start: float, step: float, end: float) -> List[float]:
    if abs(step) < 1e-15 or abs(end - start) < 1e-15:
        return [float(start)]
    vals: List[float] = []
    v = start
    for _ in range(1000000):
        if (step > 0 and v > end + 1e-12) or (step < 0 and v < end - 1e-12):
            break
        vals.append(float(v))
        v = v + step
    return vals if vals else [float(start)]

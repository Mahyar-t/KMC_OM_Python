from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path
from typing import Optional, Tuple, Any

import yaml


@dataclass
class SimConfig:
    rep_total: int = 1
    vary: str = "T"  # "T", "L"

    # Sweeps
    Tstart: int = 300
    Tstep: int = 50
    Tend: int = 300

    Eastart: float = 0.01
    Eastep: float = 0.03
    Eaend: float = 0.01

    wstart: int = 0
    wstep: int = 1
    wend: int = 0

    Efstart: float = -0.8
    Efstep: float = 0.02
    Efend: float = -0.8

    energy_mean_eV: float = 0.0
    energy_sigma_eV: float = 0.1
    energy_seed: int = 3

    Lstart: int = 50
    Lstep: int = 50
    Lend: int = 50

    # Lattice / walk
    lattice_nm: float = 1.0
    start_xyz: Tuple[int, int, int] = (0, 0, 0)

    # Nearest-neighbor KMC options
    max_steps: int = 100000
    recombination: bool = False
    k_rec: float = 0.0  # 1/s

    # Output
    save_raw: bool = False
    data_dir: Path = Path("Data")
    raw_dir: Path = Path("RawData")

    # Randomness
    seed_base: int = 3


def _to_path(p: Any) -> Path:
    return p if isinstance(p, Path) else Path(str(p))


def _resolve_paths(cfg: SimConfig, base_dir: Path) -> SimConfig:
    cfg.data_dir = (base_dir / _to_path(cfg.data_dir)).resolve()
    cfg.raw_dir = (base_dir / _to_path(cfg.raw_dir)).resolve()
    return cfg


def _load_from_yaml(yaml_path: Path) -> SimConfig:
    data = yaml.safe_load(yaml_path.read_text(encoding="utf-8")) or {}
    cfg = SimConfig()

    sim = data.get("simulation", {}) or {}
    cfg.rep_total = int(sim.get("rep_total", cfg.rep_total))
    cfg.vary = str(sim.get("vary", cfg.vary))

    sweeps = data.get("sweeps", {}) or {}
    T = sweeps.get("T", {}) or {}
    cfg.Tstart, cfg.Tstep, cfg.Tend = (
        int(T.get("start", cfg.Tstart)),
        int(T.get("step", cfg.Tstep)),
        int(T.get("end", cfg.Tend)),
    )

    L = sweeps.get("L", {}) or {}
    cfg.Lstart, cfg.Lstep, cfg.Lend = (
        int(L.get("start", cfg.Lstart)),
        int(L.get("step", cfg.Lstep)),
        int(L.get("end", cfg.Lend)),
    )

    Ea = sweeps.get("Ea", {}) or {}
    cfg.Eastart, cfg.Eastep, cfg.Eaend = (
        float(Ea.get("start", cfg.Eastart)),
        float(Ea.get("step", cfg.Eastep)),
        float(Ea.get("end", cfg.Eaend)),
    )

    Ef = sweeps.get("Ef", {}) or {}
    cfg.Efstart, cfg.Efstep, cfg.Efend = (
        float(Ef.get("start", cfg.Efstart)),
        float(Ef.get("step", cfg.Efstep)),
        float(Ef.get("end", cfg.Efend)),
    )

    w = sweeps.get("w", {}) or {}
    cfg.wstart, cfg.wstep, cfg.wend = (
        int(w.get("start", cfg.wstart)),
        int(w.get("step", cfg.wstep)),
        int(w.get("end", cfg.wend)),
    )

    walk = data.get("walk", {}) or {}
    cfg.lattice_nm = float(walk.get("lattice_nm", cfg.lattice_nm))
    xyz = walk.get("start_xyz", list(cfg.start_xyz))
    cfg.start_xyz = (int(xyz[0]), int(xyz[1]), int(xyz[2]))
    cfg.max_steps = int(walk.get("max_steps", cfg.max_steps))

    rec = data.get("recombination", {}) or {}
    cfg.recombination = bool(rec.get("enabled", cfg.recombination))
    cfg.k_rec = float(rec.get("k_rec", cfg.k_rec))

    out = data.get("output", {}) or {}
    cfg.save_raw = bool(out.get("save_raw", cfg.save_raw))
    cfg.data_dir = _to_path(out.get("data_dir", cfg.data_dir))
    cfg.raw_dir = _to_path(out.get("raw_dir", cfg.raw_dir))

    rnd = data.get("random", {}) or {}
    cfg.seed_base = int(rnd.get("seed_base", cfg.seed_base))

    return _resolve_paths(cfg, yaml_path.parent)


def _load_from_env() -> SimConfig:
    cfg = SimConfig()
    cfg.rep_total = int(os.getenv("REP", str(cfg.rep_total)))
    cfg.vary = os.getenv("VARY", cfg.vary)
    cfg.Tstart = int(os.getenv("TSTART", str(cfg.Tstart)))
    cfg.Tstep = int(os.getenv("TSTEP", str(cfg.Tstep)))
    cfg.Tend = int(os.getenv("TEND", str(cfg.Tend)))
    cfg.Lstart = int(os.getenv("LSTART", str(cfg.Lstart)))
    cfg.Lstep = int(os.getenv("LSTEP", str(cfg.Lstep)))
    cfg.Lend = int(os.getenv("LEND", str(cfg.Lend)))
    cfg.max_steps = int(os.getenv("MAX_STEPS", str(cfg.max_steps)))
    cfg.recombination = os.getenv("RECOMB", "0") == "1"
    cfg.k_rec = float(os.getenv("K_REC", str(cfg.k_rec)))
    cfg.save_raw = os.getenv("SAVE_RAW", "0") == "1"
    cfg.seed_base = int(os.getenv("SEED_BASE", str(cfg.seed_base)))

    cfg.data_dir = Path(os.getenv("DATA_DIR", str(cfg.data_dir)))
    cfg.raw_dir = Path(os.getenv("RAW_DIR", str(cfg.raw_dir)))
    return cfg


def load_config(config_path: Optional[str]) -> SimConfig:
    if config_path:
        p = Path(config_path).expanduser().resolve()
        if not p.exists():
            raise FileNotFoundError(f"Config YAML not found: {p}")
        return _load_from_yaml(p)

    default = Path("charge_transport_sim.yaml")
    if default.exists():
        return _load_from_yaml(default.resolve())

    return _load_from_env()

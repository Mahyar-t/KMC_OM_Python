from __future__ import annotations

import argparse
from .config import load_config
from .runner import run


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(
        description="KMC nearest-neighbor random walk (no traps)"
    )
    p.add_argument(
        "-c",
        "--config",
        default=None,
        help="Path to YAML config (default: ./charge_transport_sim.yaml if it exists)",
    )
    p.add_argument(
        "--dump-config", action="store_true", help="Print the resolved config on rank 0"
    )
    return p



import time
from pathlib import Path

def main(argv=None) -> None:
    args = build_parser().parse_args(argv)
    cfg = load_config(args.config)
    
    # Generate unified timestamp
    run_timestamp = time.strftime("%Y%m%d_%H%M%S")
    
    # Create timestamped results directory
    results_dir = Path("results") / run_timestamp
    results_dir.mkdir(parents=True, exist_ok=True)
    
    # Point config directories to this new folder
    cfg.data_dir = results_dir
    cfg.raw_dir = results_dir
    
    # Force the runner to use our timestamp
    run(cfg, dump_config=args.dump_config, override_timestamp=run_timestamp)

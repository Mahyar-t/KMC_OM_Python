"""
KMC nearest-neighbor charge transport (modular).

Run:
  python run_kmc.py -c charge_transport_sim.yaml
"""

from .runner import run
from .config import load_config

import sys
import os
from pathlib import Path
from typing import Optional, Literal
import glob

# Add python_version to sys.path to allow importing src
# Assuming this file is in python_version/webapp/backend/main.py
sys.path.append(str(Path(__file__).resolve().parent.parent.parent))

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd
import numpy as np
import time
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

from src.config import SimConfig
from src.runner import run

app = FastAPI(title="KMC Simulation API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For dev only
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- WebSocket & Logging Logic ---
from fastapi import WebSocket, WebSocketDisconnect
import asyncio
import io
import contextlib
import threading

stop_event = threading.Event()

class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: str):
        for connection in self.active_connections:
            try:
                await connection.send_text(message)
            except Exception:
                pass  # Handle disconnects gracefully in loop

manager = ConnectionManager()

# Global event loop reference for thread-safe scheduling
# We'll capture it at startup
loop: asyncio.AbstractEventLoop = None

@app.on_event("startup")
async def startup_event():
    global loop
    loop = asyncio.get_running_loop()

class StreamToWebSocket(io.StringIO):
    def __init__(self, original_stream, file_handle=None):
        super().__init__()
        self.original_stream = original_stream
        self.file_handle = file_handle

    def write(self, s):
        # Write to original stream (terminal)
        self.original_stream.write(s)
        # Write to file if provided
        if self.file_handle:
             self.file_handle.write(s)
             self.file_handle.flush()
        # Schedule broadcast to websockets
        if loop and loop.is_running():
            asyncio.run_coroutine_threadsafe(manager.broadcast(s), loop)
        return len(s)

    def flush(self):
        self.original_stream.flush()

@app.websocket("/ws/logs")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            # Keep connection alive, maybe receive commands later
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)

# ---------------------------------

class SimRequest(BaseModel):
    rep_total: int = 1
    vary: Literal["T", "L", "w", "Ef", "Ea"] = "T"
    
    Tstart: int = 300
    Tstep: int = 50
    Tend: int = 300
    
    Lstart: int = 50
    Lstep: int = 50
    Lend: int = 50
    
    Eastart: float = 0.01
    Eastep: float = 0.03
    Eaend: float = 0.01

    Efstart: float = -0.8
    Efstep: float = 0.02
    Efend: float = -0.8
    
    wstart: int = 0
    wstep: int = 1
    wend: int = 0
    
    lattice_nm: float = 1.0
    start_xyz: list[int] = [0, 0, 0]
    max_steps: int = 100000
    
    energy_mean_eV: float = 0.0
    energy_sigma_eV: float = 0.1
    energy_seed: int = 3
    
    recombination: bool = False
    k_rec: float = 0.0
    
    # Output Control
    save_raw: bool = False
    seed_base: int = 3

@app.get("/api/config")
async def get_config():
    """Return default configuration."""
    cfg = SimConfig()
    return cfg.__dict__

@app.post("/api/stop")
async def stop_simulation():
    stop_event.set()
    return {"status": "stopping"}

@app.post("/api/simulate")
async def run_simulation(req: SimRequest):
    """Run simulation and return results."""
    try:
        cfg = SimConfig()
        req_dict = req.model_dump()
        
        for key, value in req_dict.items():
            if hasattr(cfg, key):
                setattr(cfg, key, value)
        
        # explicit conversion for tuple types if needed
        if hasattr(cfg, 'start_xyz') and isinstance(cfg.start_xyz, list):
             cfg.start_xyz = tuple(cfg.start_xyz)
        
        # Generate unified timestamp
        run_timestamp = time.strftime("%Y%m%d_%H%M%S")
        
        # Create timestamped results directory
        results_dir = Path("results") / run_timestamp
        results_dir.mkdir(parents=True, exist_ok=True)
        
        # Point config directories to this new folder
        cfg.data_dir = results_dir
        cfg.raw_dir = results_dir  # Save raw data here too
        
        # We need to capture stdout/stderr from the blocking run() call.
        # Since run() is blocking, fastapi runs it in a threadpool.
        # We can wrap the call to redirect output.

        # Clear stop event before starting
        stop_event.clear()

        log_file_path = results_dir / f"terminal_log_{run_timestamp}.txt"
        
        def blocking_run():
            # Open log file
            try:
                with open(log_file_path, "w", encoding="utf-8") as log_f:
                    # Setup redirection
                    # Note: TQDM writes to stderr by default.
                    new_stdout = StreamToWebSocket(sys.stdout, file_handle=log_f)
                    new_stderr = StreamToWebSocket(sys.stderr, file_handle=log_f)
                    
                    with contextlib.redirect_stdout(new_stdout), contextlib.redirect_stderr(new_stderr):
                        run(cfg, should_stop=stop_event.is_set, override_timestamp=run_timestamp)
            except Exception as e:
                print(f"Error opening log file: {e}")
                # Fallback run without logging to file if fails
                run(cfg, should_stop=stop_event.is_set, override_timestamp=run_timestamp)

        # Run in threadpool
        from fastapi.concurrency import run_in_threadpool
        await run_in_threadpool(blocking_run)
        
        # Find the latest CSV in the specific results directory
        # Since we just ran it, it should be the only one or one of few if multiprocess
        list_of_files = glob.glob(str(results_dir / "*.csv"))
        if not list_of_files:
            raise HTTPException(status_code=500, detail="No output file generated")
            
        latest_file = max(list_of_files, key=os.path.getctime)
        
        # Read CSV and return JSON
        df = pd.read_csv(latest_file)
        
        # Return as list of dicts for easy frontend consumption
        results = df.to_dict(orient="records")

        # --- Calculate Energy Histogram ---
        energy_hist_data = []
        try:
            energy_file = results_dir / f"energy_landscape_{run_timestamp}.txt"
            if energy_file.exists():
                # Read specific columns to save memory if large
                df_energy = pd.read_csv(energy_file, usecols=["energy_eV"])
                energies = df_energy["energy_eV"].values
                
                # Compute histogram (50 bins)
                counts, bin_edges = np.histogram(energies, bins=50)
                
                # Format for Recharts: [{ bin: center, count: N }]
                for i in range(len(counts)):
                    bin_center = (bin_edges[i] + bin_edges[i+1]) / 2
                    energy_hist_data.append({
                        "bin": float(f"{bin_center:.4f}"), # Format for display
                        "count": int(counts[i])
                    })
        except Exception as e:
            print(f"[Backend] Error computing histogram: {e}")
            
        # List all generated files for individual download
        artifacts = []
        for file_path in results_dir.iterdir():
            if file_path.is_file():
                artifacts.append({
                    "name": file_path.name,
                    "url": f"/results/{run_timestamp}/{file_path.name}"
                })
        
        # Sort artifacts by name for consistent order
        artifacts.sort(key=lambda x: x["name"])

        return {
            "status": "success",
            "results": results,
            "file": latest_file,
            "file_url": f"/results/{run_timestamp}/{os.path.basename(latest_file)}",
            "artifacts": artifacts,
            "energy_histogram": energy_hist_data
        }
        

    except Exception as e:
        # Broadcast error too
        if loop and loop.is_running():
             asyncio.run_coroutine_threadsafe(manager.broadcast(f"\nError: {str(e)}\n"), loop)
        raise HTTPException(status_code=500, detail=str(e))

# --- SPA Static File Serving ---
# Serve frontend from 'static' directory if it exists (Docker/Deployment mode)
static_dir = Path(__file__).parent / "static"

# Serve results directory for downloads
# Ensure directory exists first? It might not exist on fresh start until first run
Path("results").mkdir(exist_ok=True)
app.mount("/results", StaticFiles(directory="results"), name="results")

if static_dir.exists():
    app.mount("/assets", StaticFiles(directory=static_dir / "assets"), name="assets")

    # Catch-all route for SPA
    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        # Check if file exists in static root (e.g. favicon.ico, vite.svg)
        file_path = static_dir / full_path
        if file_path.exists() and file_path.is_file():
            return FileResponse(file_path)
            
        # Otherwise serve index.html for React routing
        return FileResponse(static_dir / "index.html")

if __name__ == "__main__":
    import uvicorn
    # Run from parent directory to ensure imports work
    uvicorn.run(app, host="0.0.0.0", port=8000)

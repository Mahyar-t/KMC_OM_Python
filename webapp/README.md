# KMC Simulation Web Application

This directory contains the web-based interface for the KMC Charge Transport Simulator. It allows you to configure simulation parameters, run simulations, view real-time logs, and visualize results directly in your browser.

## Features

- **Interactive Configuration**: Easy-to-use form for setting all simulation parameters (Temperature, Lattice size, Energy landscape, etc.).
- **Real-time Logging**: Built-in terminal window that streams logs and progress bars directly from the backend.
- **Results Visualization**: Auto-generated tables and charts for simulation results (e.g., Mobility vs Temperature).
- **Full Integration**: seamless connection between the Python backend and React frontend.

## Prerequisites

- **Python 3.9+** (with `fastapi`, `uvicorn`, `pandas`, `websockets` installed)
- **Node.js 18+** (for building/running the frontend)
- **pnpm** (recommended) or npm

## Installation

The dependencies are managed separately for backend and frontend.

### 1. Backend

The backend dependencies are standard Python packages.

```bash
# In the project root (python_version/)
pip install fastapi uvicorn pandas websockets
```

### 2. Frontend

The frontend uses React + Vite.

```bash
cd webapp/frontend
pnpm install
# or
npm install
```

## Running the App

The easiest way to run the application is using the helper script in the root directory:

```bash
# From python_version/ root directory
./run_app.sh
```

This script will:

1.  Start the FastAPI backend server on `http://localhost:8000`
2.  Start the Vite frontend development server on `http://localhost:5173`
3.  Combine their output and manage the processes.

Open **http://localhost:5173** in your browser to use the app.

## Project Structure

- `backend/`: FastAPI application (`main.py`) that wraps the KMC simulation engine.
- `frontend/`: React application (Vite project) for the user interface.
  - `src/components/LogTerminal.jsx`: The xterm.js component for real-time logs.
  - `src/api.js`: API client for communicating with the backend.

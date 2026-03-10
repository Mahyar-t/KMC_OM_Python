#!/bin/bash

# Get the directory of this script
DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

# Function to kill child processes on exit
cleanup() {
    echo "Stopping servers..."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit
}

trap cleanup SIGINT SIGTERM

# Start Backend
echo "Starting Backend at http://localhost:8000..."
cd "$DIR"
# Check for virtual environment
if [ -d ".venv" ]; then
    echo "Activating virtual environment..."
    source .venv/bin/activate
fi

python3 -m uvicorn webapp.backend.main:app --host 0.0.0.0 --port 8000 > backend.log 2>&1 &
BACKEND_PID=$!
echo "Backend PID: $BACKEND_PID"

# Start Frontend
echo "Starting Frontend..."
cd "$DIR/webapp/frontend"

# Use pnpm if available, otherwise npm
CMD="npm"
if command -v pnpm &> /dev/null; then
    CMD="pnpm"
fi

$CMD run dev > frontend.log 2>&1 &
FRONTEND_PID=$!
echo "Frontend PID: $FRONTEND_PID"

echo "------------------------------------------------"
echo "KMC Web App is running!"
echo "Open http://localhost:5173 in your browser."
echo "Logs are written to backend.log and frontend.log"
echo "Press Ctrl+C to stop."
echo "------------------------------------------------"

wait $BACKEND_PID $FRONTEND_PID

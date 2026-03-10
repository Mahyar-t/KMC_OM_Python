# Stage 1: Build React Frontend
FROM node:18-alpine as build-frontend
WORKDIR /app/webapp/frontend

# Copy package files first for caching
COPY webapp/frontend/package*.json ./
RUN npm install

# Copy source and build
COPY webapp/frontend ./
RUN npm run build

# Stage 2: Python Backend & Runtime
FROM python:3.9-slim
WORKDIR /app

# Install system dependencies (gcc for compiling some python libs)
RUN apt-get update && apt-get install -y --no-install-recommends gcc && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy entire project
COPY . .

# Copy built frontend assets to the backend's static folder
# This matches the 'static_dir' logic we added to main.py
RUN mkdir -p webapp/backend/static
COPY --from=build-frontend /app/webapp/frontend/dist /app/webapp/backend/static

# Expose the API port
EXPOSE 8000

# Run the unified server
CMD ["python", "webapp/backend/main.py"]

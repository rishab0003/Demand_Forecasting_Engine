FROM python:3.11-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libgomp1 \
    libpq-dev \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Copy dependency definition
COPY requirements.txt .

# Install Python requirements
RUN pip install --no-cache-dir -r requirements.txt

# Copy source code and backend modules
COPY src/ ./src/
COPY backend/ ./backend/
COPY requirements.txt .

# Expose FastAPI port
EXPOSE 8000

# Entrypoint command
CMD ["uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "8000"]

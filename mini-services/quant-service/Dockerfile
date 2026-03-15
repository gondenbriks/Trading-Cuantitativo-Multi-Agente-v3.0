# ─────────────────────────────────────────────────────────────────────────────
# Backend Dockerfile — Trading Cuantitativo Quant Service
# FastAPI + Python 3.11 | Puerto 3031
# ─────────────────────────────────────────────────────────────────────────────

FROM python:3.11-slim AS base

# System dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    g++ \
    libgomp1 \
    ffmpeg \
    curl \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# ── Install Python dependencies ────────────────────────────────────────────
COPY requirements.txt .

# Install core dependencies first (faster layer caching)
RUN pip install --no-cache-dir \
    fastapi>=0.109.0 \
    uvicorn>=0.27.0 \
    pydantic>=2.5.0 \
    pydantic-settings>=2.0.0 \
    numpy>=1.26.0 \
    pandas>=2.1.0 \
    yfinance>=0.2.35 \
    scikit-learn>=1.4.0 \
    xgboost>=2.0.3 \
    scipy>=1.12.0

# Install remaining dependencies
RUN pip install --no-cache-dir -r requirements.txt

# ── Copy application code ──────────────────────────────────────────────────
COPY . .

# Create necessary directories
RUN mkdir -p ./chroma_db ./cache ./logs

# ── Health check ───────────────────────────────────────────────────────────
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
    CMD curl -f http://localhost:3031/health || exit 1

# ── Runtime configuration ──────────────────────────────────────────────────
ENV PYTHONPATH=/app
ENV PYTHONUNBUFFERED=1
ENV ENVIRONMENT=production

EXPOSE 3031

CMD ["uvicorn", "main:app", \
     "--host", "0.0.0.0", \
     "--port", "3031", \
     "--workers", "2", \
     "--log-level", "info"]

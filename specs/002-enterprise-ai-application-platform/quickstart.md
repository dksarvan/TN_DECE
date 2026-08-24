# Quickstart: Enterprise AI Application Processing & Evaluation Platform

**Feature**: 002-enterprise-ai-application-platform  
**Date**: 2026-08-24

## Prerequisites

- Python 3.11+, Node.js 20 LTS
- PostgreSQL 15+, Neo4j 5+, Qdrant, MinIO, Redis 7+
- Temporal server (reused from [001-workflow-routing-engine](../001-workflow-routing-engine/quickstart.md))
- Docker & Docker Compose (recommended for all infra dependencies)

## Repository Layout

```
backend/    # FastAPI service — all AI processing, workflow, data
frontend/   # React + TypeScript + Material UI SPA
```

## Backend Setup

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -e ".[dev]"
docker compose up -d postgres neo4j qdrant minio redis temporal
alembic upgrade head
python -m src.workflow.worker &          # Temporal worker (workflow module)
uvicorn src.main:app --reload --port 8000
```

## Frontend Setup

```bash
cd frontend
npm install
npm run dev    # Vite dev server, defaults to http://localhost:5173
```

Configure `frontend/.env`:
```
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

## Verify Installation

```bash
curl http://localhost:8000/health

# Create an applicant and a draft application
curl -X POST http://localhost:8000/api/v1/applications \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <applicant-token>" \
  -d '{"scheme_type": "environmental_restoration_grant", "applicant_id": "<uuid>"}'
```

Open `http://localhost:5173` to use the frontend against the local backend.

## Run Tests

```bash
# Backend
cd backend
pytest tests/unit -v
pytest tests/integration -v   # requires Docker services running

# Frontend
cd frontend
npm run test          # Vitest unit tests
npm run test:e2e       # Playwright E2E (requires backend running)
```

## Key Environment Variables (Backend)

| Variable | Default | Description |
|---|---|---|
| DATABASE_URL | postgresql://localhost/platform | PostgreSQL connection |
| NEO4J_URI | bolt://localhost:7687 | Knowledge Graph |
| QDRANT_URL | http://localhost:6333 | Vector Store |
| MINIO_ENDPOINT | localhost:9000 | Object store for documents |
| TEMPORAL_HOST | localhost:7233 | Workflow orchestration |
| DATA_RETENTION_YEARS | 7 | Per FR-044 |
| FRAUD_SCORE_ESCALATION_THRESHOLD | 70 | Per FR-046 |
| HIGH_FUNDING_THRESHOLD_INR | 5000000 | Per FR-046 (₹50,00,000) |

## Architecture Overview

```
┌────────────────────┐        REST API         ┌─────────────────────────┐
│   frontend/         │ ─────────────────────── │   backend/                │
│  (React + MUI SPA)  │                          │  (FastAPI)                 │
└────────────────────┘                          └───────────┬───────────────┘
                                                              │
                     ┌────────────────────────────────────────┼───────────────────────┐
                     │                    │                     │                        │
              ┌──────▼──────┐    ┌────────▼────────┐   ┌───────▼───────┐      ┌────────▼────────┐
              │ AI Extraction│    │ Scoring/Fraud    │   │ Workflow        │      │ Copilots/Guard-  │
              │ OCR/NER/Trans│    │ Detection        │   │ (see 001 spec)  │      │ rails/Model Route│
              └──────┬──────┘    └────────┬────────┘   └───────┬───────┘      └────────┬────────┘
                     │                    │                     │                        │
              ┌──────▼────────────────────▼─────────────────────▼────────────────────────▼──────┐
              │        PostgreSQL  +  Neo4j (Knowledge Graph)  +  Qdrant (Vector Store)  +  MinIO   │
              └──────────────────────────────────────────────────────────────────────────────────────┘
```

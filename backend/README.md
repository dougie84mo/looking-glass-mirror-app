# Smart Mirror Fleet Management - Backend

FastAPI + GraphQL backend for managing Smart Mirror device fleets.

## Tech Stack

- **FastAPI** 0.109+ - Modern Python web framework
- **Ariadne** - Schema-first GraphQL for Python
- **MongoDB** 7.0+ with Motor - Async database driver
- **Redis** - Caching and Celery broker
- **Celery** - Distributed task queue
- **Poetry** - Dependency management

## Setup

### Prerequisites

- Python 3.11+
- Docker and Docker Compose
- Poetry

### Installation

1. Install dependencies:
```bash
poetry install
```

2. Copy environment file:
```bash
cp .env.example .env
```

3. Update `.env` with your configuration (OIDC, Stripe, etc.)

### Running with Docker

```bash
docker compose up -d
```

This starts:
- MongoDB on port 27017
- Redis on port 6379
- API on port 4000
- Celery worker

### Running Locally

```bash
# Start MongoDB and Redis
docker compose up mongodb redis -d

# Activate Poetry environment
poetry shell

# Run the API
uvicorn app.main:app --reload --port 4000
```

## API Endpoints

- GraphQL Playground: http://localhost:4000/graphql
- REST API (devices): http://localhost:4000/api/devices/*
- Health Check: http://localhost:4000/health

## Testing

```bash
# Run all tests
poetry run pytest

# Run with coverage
poetry run pytest --cov=app --cov-report=html

# Run specific test file
poetry run pytest tests/test_auth.py
```

## Project Structure

```
backend/
├── app/
│   ├── main.py              # FastAPI app entry point
│   ├── config.py            # Settings and configuration
│   ├── models/              # Pydantic models
│   ├── graphql/             # GraphQL schema and resolvers
│   ├── api/                 # REST endpoints for devices
│   ├── services/            # Business logic
│   ├── db/                  # Database connection and repositories
│   ├── tasks/               # Celery tasks
│   └── utils/               # Utilities
├── tests/                   # Test suite
├── pyproject.toml           # Poetry dependencies
├── Dockerfile               # Docker image
└── docker-compose.yml       # Docker services
```

## Development

```bash
# Format code
poetry run black app tests

# Lint
poetry run ruff app tests

# Type checking
poetry run mypy app
```

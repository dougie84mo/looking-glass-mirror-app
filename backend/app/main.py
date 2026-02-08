from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.config import settings
from app.db.mongodb import mongodb
from app.graphql.schema import schema
from app.graphql.context import GraphQLContext
from ariadne.asgi import GraphQL
from app.api import devices, websocket, billing


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan manager."""
    # Startup
    await mongodb.connect()
    await mongodb.create_indexes()
    print("✓ Smart Mirror Backend API started")
    
    yield
    
    # Shutdown
    await mongodb.disconnect()
    print("✓ Smart Mirror Backend API stopped")


# Create FastAPI app
app = FastAPI(
    title="Smart Mirror Fleet Management API",
    description="Backend API for managing Smart Mirror device fleets",
    version="0.1.0",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Context builder for GraphQL
async def get_context_value(request: Request):
    """Build GraphQL context from request."""
    return await GraphQLContext.from_request(request)

# Mount GraphQL
graphql_app = GraphQL(
    schema,
    debug=settings.app_env == "development",
    context_value=get_context_value
)
app.mount("/graphql", graphql_app)

# REST API routes for devices
app.include_router(devices.router, prefix="/api/devices", tags=["devices"])
app.include_router(websocket.router, prefix="/api/devices", tags=["websocket"])

# REST API routes for billing webhooks
app.include_router(billing.router, prefix="/api", tags=["billing"])


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "version": "0.1.0",
        "environment": settings.app_env
    }


@app.get("/")
async def root():
    """Root endpoint."""
    return {
        "message": "Smart Mirror Fleet Management API",
        "graphql": "/graphql",
        "health": "/health"
    }

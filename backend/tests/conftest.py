import pytest
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings


@pytest.fixture(scope="session")
def event_loop():
    """Create event loop for async tests."""
    loop = asyncio.get_event_loop_policy().new_event_loop()
    yield loop
    loop.close()


@pytest.fixture(scope="session")
async def test_db():
    """Create test database connection."""
    client = AsyncIOMotorClient(settings.mongodb_uri)
    db = client["smart_mirror_test"]
    
    yield db
    
    # Cleanup
    await client.drop_database("smart_mirror_test")
    client.close()


@pytest.fixture
async def mock_user():
    """Create mock user for testing."""
    return {
        "_id": "mock_user_id",
        "tenant_id": "mock_tenant_id",
        "email": "test@example.com",
        "name": "Test User",
        "role": "owner",
        "location_ids": [],
        "oidc_sub": "auth0|mock123",
        "invite_status": "accepted",
    }


@pytest.fixture
async def mock_device():
    """Create mock device for testing."""
    return {
        "_id": "mock_device_id",
        "device_id": "SM-TEST123",
        "tenant_id": None,
        "location_id": None,
        "name": "Test Mirror",
        "status": "offline",
        "public_key": "mock_public_key",
        "firmware_version": "1.0.0",
        "capabilities": {
            "camera": True,
            "touchscreen": True,
            "nfc": False,
        },
        "health": {
            "cpu_usage": 0.0,
            "memory_usage": 0.0,
            "storage_usage": 0.0,
            "uptime": 0,
            "last_seen": "2024-01-01T00:00:00",
        },
    }

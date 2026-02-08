import pytest
from app.services.device_service import DeviceService
from app.utils.validators import validate_device_id


def test_validate_device_id():
    """Test device ID validation."""
    # Valid IDs
    assert validate_device_id("SM-ABC123DEF456")
    assert validate_device_id("MIR-1234567890")
    
    # Invalid IDs
    assert not validate_device_id("invalid")
    assert not validate_device_id("SM-")
    assert not validate_device_id("SM-abc")  # Lowercase not allowed
    assert not validate_device_id("12345")


@pytest.mark.asyncio
async def test_generate_provisioning_token():
    """Test provisioning token generation."""
    device_service = DeviceService(None)  # type: ignore
    
    token = device_service.generate_provisioning_token(
        device_id="SM-TEST123",
        private_key_pem="mock_key",
        expire_minutes=15
    )
    
    assert token is not None
    assert isinstance(token, str)
    assert len(token) > 0


@pytest.mark.asyncio
async def test_verify_provisioning_token():
    """Test provisioning token verification."""
    device_service = DeviceService(None)  # type: ignore
    
    # Generate token
    token = device_service.generate_provisioning_token(
        device_id="SM-TEST123",
        private_key_pem="mock_key",
        expire_minutes=15
    )
    
    # Verify with correct device ID
    assert device_service.verify_provisioning_token(token, "SM-TEST123")
    
    # Verify with wrong device ID should fail
    assert not device_service.verify_provisioning_token(token, "SM-WRONG123")
    
    # Verify with invalid token
    assert not device_service.verify_provisioning_token("invalid_token", "SM-TEST123")

from typing import Dict, Any, Optional
from datetime import datetime, timedelta
from app.db.repositories.device_repo import DeviceRepository
from app.db.repositories.tenant_repo import TenantRepository
from app.utils.encryption import EncryptionService
from app.utils.validators import validate_device_id
from motor.motor_asyncio import AsyncIOMotorDatabase
import secrets
import jwt


class DeviceService:
    """Service for device management and pairing."""
    
    def __init__(self, database: AsyncIOMotorDatabase):
        self.db = database
        self.device_repo = DeviceRepository(database)
        self.tenant_repo = TenantRepository(database)
    
    def generate_provisioning_token(
        self,
        device_id: str,
        private_key_pem: str,
        expire_minutes: int = 15
    ) -> str:
        """
        Generate provisioning token for device pairing.
        
        Args:
            device_id: Device identifier
            private_key_pem: Device private key
            expire_minutes: Token expiration time
            
        Returns:
            JWT provisioning token
        """
        payload = {
            "device_id": device_id,
            "exp": datetime.utcnow() + timedelta(minutes=expire_minutes),
            "iat": datetime.utcnow(),
            "nonce": secrets.token_hex(16)
        }
        
        # Note: In production, this would be signed with device's private key
        # For now, we'll use a simple JWT without signature verification
        token = jwt.encode(payload, "device_secret", algorithm="HS256")
        
        return token
    
    def verify_provisioning_token(self, token: str, device_id: str) -> bool:
        """
        Verify provisioning token.
        
        Args:
            token: Provisioning token
            device_id: Expected device ID
            
        Returns:
            True if valid, False otherwise
        """
        try:
            payload = jwt.decode(token, "device_secret", algorithms=["HS256"])
            
            # Check device ID matches
            if payload.get("device_id") != device_id:
                return False
            
            # Token expiration is automatically checked by jwt.decode
            return True
            
        except jwt.ExpiredSignatureError:
            return False
        except Exception:
            return False
    
    async def claim_device(
        self,
        device_id: str,
        provisioning_token: str,
        tenant_id: str,
        location_id: str,
        device_name: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Claim a device to a tenant and location.
        
        Args:
            device_id: Device hardware ID
            provisioning_token: Provisioning token from QR
            tenant_id: Tenant claiming the device
            location_id: Location to assign device
            device_name: Optional custom device name
            
        Returns:
            Result dict with success status and errors
        """
        # Find device
        device = await self.device_repo.find_by_device_id(device_id)
        
        if not device:
            return {
                "success": False,
                "device": None,
                "errors": [{"code": "DEVICE_NOT_FOUND", "message": "Device not registered"}]
            }
        
        # Check if already claimed
        if device.get("tenant_id"):
            return {
                "success": False,
                "device": None,
                "errors": [{"code": "ALREADY_CLAIMED", "message": "Device already paired to another tenant"}]
            }
        
        # Verify provisioning token
        if not self.verify_provisioning_token(provisioning_token, device_id):
            return {
                "success": False,
                "device": None,
                "errors": [{"code": "INVALID_TOKEN", "message": "QR code expired or invalid"}]
            }
        
        # Check tenant device limit
        tenant = await self.tenant_repo.find_by_id(tenant_id)
        if not tenant:
            return {
                "success": False,
                "device": None,
                "errors": [{"code": "TENANT_NOT_FOUND", "message": "Tenant not found"}]
            }
        
        device_count = await self.device_repo.count_by_tenant(tenant_id)
        if device_count >= tenant.get("device_limit", 1):
            return {
                "success": False,
                "device": None,
                "errors": [{"code": "DEVICE_LIMIT_REACHED", "message": "Device limit reached. Upgrade subscription."}]
            }
        
        # Claim device
        update_data = {
            "tenant_id": tenant_id,
            "location_id": location_id,
            "name": device_name or device.get("name"),
            "claimed_at": datetime.utcnow()
        }
        
        await self.device_repo.update(device["_id"], update_data)
        
        # Fetch updated device
        updated_device = await self.device_repo.find_by_id(device["_id"])
        
        return {
            "success": True,
            "device": updated_device,
            "errors": []
        }
    
    async def unclaim_device(self, device_id: str, tenant_id: str) -> bool:
        """
        Unclaim a device (factory reset).
        
        Args:
            device_id: Device MongoDB ID
            tenant_id: Tenant performing the action
            
        Returns:
            True if successful, False otherwise
        """
        device = await self.device_repo.find_by_id(device_id)
        
        if not device or device.get("tenant_id") != tenant_id:
            return False
        
        # Reset device to unclaimed state
        update_data = {
            "tenant_id": None,
            "location_id": None,
            "claimed_at": None,
            "status": "offline"
        }
        
        return await self.device_repo.update(device_id, update_data)

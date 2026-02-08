from app.db.repositories.base import BaseRepository
from motor.motor_asyncio import AsyncIOMotorDatabase
from typing import Optional, List, Dict, Any


class DeviceRepository(BaseRepository):
    """Repository for device operations."""
    
    def __init__(self, database: AsyncIOMotorDatabase):
        super().__init__(database, "devices")
    
    async def find_by_device_id(self, device_id: str) -> Optional[Dict[str, Any]]:
        """Find device by hardware device ID."""
        return await self.find_one({"device_id": device_id})
    
    async def find_by_tenant(
        self,
        tenant_id: str,
        status: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        """Find devices by tenant ID and optional status."""
        query = {"tenant_id": tenant_id}
        if status:
            query["status"] = status
        return await self.find_many(query)
    
    async def find_by_location(
        self,
        location_id: str,
        status: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        """Find devices by location ID and optional status."""
        query = {"location_id": location_id}
        if status:
            query["status"] = status
        return await self.find_many(query)
    
    async def find_unclaimed(self) -> List[Dict[str, Any]]:
        """Find all unclaimed devices."""
        return await self.find_many({"tenant_id": None})
    
    async def count_by_tenant(self, tenant_id: str) -> int:
        """Count devices for a tenant."""
        return await self.count({"tenant_id": tenant_id})

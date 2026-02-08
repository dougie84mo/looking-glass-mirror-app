from app.db.repositories.base import BaseRepository
from motor.motor_asyncio import AsyncIOMotorDatabase
from typing import List, Dict, Any


class DeviceCommandRepository(BaseRepository):
    """Repository for device command operations."""
    
    def __init__(self, database: AsyncIOMotorDatabase):
        super().__init__(database, "device_commands")
    
    async def find_by_device(
        self,
        device_id: str,
        limit: int = 50
    ) -> List[Dict[str, Any]]:
        """Find commands for a device, sorted by creation time (newest first)."""
        return await self.find_many(
            {"device_id": device_id},
            limit=limit,
            sort=[("created_at", -1)]
        )
    
    async def find_pending_commands(self, device_id: str) -> List[Dict[str, Any]]:
        """Find pending commands for a device."""
        return await self.find_many(
            {"device_id": device_id, "status": "pending"},
            sort=[("created_at", 1)]
        )

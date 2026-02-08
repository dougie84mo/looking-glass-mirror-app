from app.db.repositories.base import BaseRepository
from motor.motor_asyncio import AsyncIOMotorDatabase
from typing import List, Dict, Any


class LocationRepository(BaseRepository):
    """Repository for location operations."""
    
    def __init__(self, database: AsyncIOMotorDatabase):
        super().__init__(database, "locations")
    
    async def find_by_tenant(self, tenant_id: str, active_only: bool = False) -> List[Dict[str, Any]]:
        """Find locations by tenant ID."""
        query = {"tenant_id": tenant_id}
        if active_only:
            query["is_active"] = True
        return await self.find_many(query)

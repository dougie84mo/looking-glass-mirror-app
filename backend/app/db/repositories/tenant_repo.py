from app.db.repositories.base import BaseRepository
from motor.motor_asyncio import AsyncIOMotorDatabase
from typing import Optional, Dict, Any


class TenantRepository(BaseRepository):
    """Repository for tenant operations."""
    
    def __init__(self, database: AsyncIOMotorDatabase):
        super().__init__(database, "tenants")
    
    async def find_by_subscription_id(self, subscription_id: str) -> Optional[Dict[str, Any]]:
        """Find tenant by Stripe subscription ID."""
        return await self.find_one({"subscription_id": subscription_id})

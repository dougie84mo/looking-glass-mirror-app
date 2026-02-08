from app.db.repositories.base import BaseRepository
from motor.motor_asyncio import AsyncIOMotorDatabase
from typing import Optional, List, Dict, Any


class UserRepository(BaseRepository):
    """Repository for user operations."""
    
    def __init__(self, database: AsyncIOMotorDatabase):
        super().__init__(database, "users")
    
    async def find_by_oidc_sub(self, oidc_sub: str) -> Optional[Dict[str, Any]]:
        """Find user by OIDC subject."""
        return await self.find_one({"oidc_sub": oidc_sub})
    
    async def find_by_email(self, email: str) -> Optional[Dict[str, Any]]:
        """Find user by email."""
        return await self.find_one({"email": email})
    
    async def find_by_tenant(self, tenant_id: str) -> List[Dict[str, Any]]:
        """Find all users in a tenant."""
        return await self.find_many({"tenant_id": tenant_id})
    
    async def find_by_invite_token(self, token: str) -> Optional[Dict[str, Any]]:
        """Find user by invite token."""
        return await self.find_one({"invite_token": token})

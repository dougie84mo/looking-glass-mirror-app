from typing import Optional, Dict, Any
from app.utils.jwt import JWTValidator
from app.db.repositories.user_repo import UserRepository
from motor.motor_asyncio import AsyncIOMotorDatabase


class AuthService:
    """Authentication service for OIDC token validation and user management."""
    
    def __init__(self, database: AsyncIOMotorDatabase):
        self.db = database
        self.user_repo = UserRepository(database)
    
    async def authenticate_token(self, token: str) -> Optional[Dict[str, Any]]:
        """
        Authenticate user from JWT token.
        
        Args:
            token: JWT access token
            
        Returns:
            User data if authenticated, None otherwise
        """
        try:
            # Validate token with OIDC provider
            claims = await JWTValidator.validate_token(token)
            
            # Get OIDC subject
            oidc_sub = claims.get("sub")
            if not oidc_sub:
                return None
            
            # Find user in database
            user = await self.user_repo.find_by_oidc_sub(oidc_sub)
            
            return user
            
        except Exception as e:
            print(f"Authentication failed: {e}")
            return None
    
    async def create_user_from_oidc(
        self,
        oidc_sub: str,
        email: str,
        name: str,
        tenant_id: str,
        role: str = "owner"
    ) -> Dict[str, Any]:
        """
        Create a new user from OIDC registration.
        
        Args:
            oidc_sub: OIDC subject identifier
            email: User email
            name: User name
            tenant_id: Tenant ID
            role: User role (default: owner)
            
        Returns:
            Created user data
        """
        user_data = {
            "oidc_sub": oidc_sub,
            "email": email,
            "name": name,
            "tenant_id": tenant_id,
            "role": role,
            "location_ids": [],  # Empty = all locations
            "invite_status": "accepted"
        }
        
        user_id = await self.user_repo.create(user_data)
        user = await self.user_repo.find_by_id(user_id)
        
        return user
    
    async def get_user_by_oidc_sub(self, oidc_sub: str) -> Optional[Dict[str, Any]]:
        """Get user by OIDC subject."""
        return await self.user_repo.find_by_oidc_sub(oidc_sub)

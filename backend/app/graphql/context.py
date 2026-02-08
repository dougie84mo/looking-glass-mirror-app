from typing import Optional, Dict, Any
from fastapi import Request
from app.db.mongodb import mongodb
from app.utils.jwt import JWTValidator
from app.db.repositories.user_repo import UserRepository


class GraphQLContext:
    """GraphQL context with request info and authenticated user."""
    
    def __init__(
        self,
        request: Request,
        user: Optional[Dict[str, Any]] = None,
        tenant_id: Optional[str] = None
    ):
        self.request = request
        self.user = user
        self.tenant_id = tenant_id
        self.db = mongodb.get_database()
    
    @classmethod
    async def from_request(cls, request: Request) -> "GraphQLContext":
        """
        Create context from FastAPI request.
        
        Extracts and validates JWT token, loads user data.
        """
        # Get authorization header
        auth_header = request.headers.get("authorization", "")
        
        user = None
        tenant_id = None
        
        if auth_header.startswith("Bearer "):
            token = auth_header.replace("Bearer ", "")
            
            try:
                # Validate token
                claims = await JWTValidator.validate_token(token)
                
                # Load user from database
                user_repo = UserRepository(mongodb.get_database())
                user = await user_repo.find_by_oidc_sub(claims.get("sub"))
                
                # If user doesn't exist, create a new user (first-time login)
                if not user and claims.get("sub"):
                    from app.models.user import User, Role
                    import httpx
                    from app.config import settings
                    
                    # Fetch user info from Auth0 userinfo endpoint to get email
                    userinfo = {}
                    try:
                        async with httpx.AsyncClient() as client:
                            # Use the token to call userinfo endpoint
                            userinfo_response = await client.get(
                                f"{settings.oidc_issuer}userinfo",
                                headers={"Authorization": f"Bearer {token}"}
                            )
                            if userinfo_response.status_code == 200:
                                userinfo = userinfo_response.json()
                    except Exception as e:
                        print(f"Failed to fetch userinfo: {e}")
                    
                    # Get email from userinfo or claims
                    email = userinfo.get("email") or claims.get("email")
                    if not email:
                        # If still no email, we can't create the user
                        print("Cannot create user: no email available")
                        raise Exception("Email is required to create user")
                    
                    name = userinfo.get("name") or claims.get("name") or email.split("@")[0]
                    
                    new_user = User(
                        tenant_id=None,  # Will be set during onboarding
                        email=email,
                        name=name,
                        role=Role.OWNER,  # Default to owner for new accounts
                        oidc_sub=claims.get("sub"),
                        onboarding_completed=False
                    )
                    user_id = await user_repo.create(new_user.model_dump(by_alias=True, exclude={"id"}))
                    # Fetch the created user to get full document
                    user = await user_repo.find_by_id(user_id)
                
                if user:
                    tenant_id = user.get("tenant_id")
                    
            except Exception as e:
                # Invalid token - context will have no user
                print(f"Token validation failed: {e}")
        
        return cls(request, user, tenant_id)

from jose import jwt, JWTError
from typing import Dict, Any, Optional
from datetime import datetime, timedelta
from app.config import settings
import httpx


class JWTValidator:
    """JWT token validation using OIDC provider."""
    
    _jwks_cache: Optional[Dict[str, Any]] = None
    _jwks_cache_time: Optional[datetime] = None
    
    @classmethod
    async def get_jwks(cls) -> Dict[str, Any]:
        """Fetch JWKS from OIDC provider with caching."""
        if cls._jwks_cache and cls._jwks_cache_time:
            if datetime.utcnow() - cls._jwks_cache_time < timedelta(hours=1):
                return cls._jwks_cache
        
        async with httpx.AsyncClient() as client:
            response = await client.get(settings.oidc_jwks_uri)
            response.raise_for_status()
            cls._jwks_cache = response.json()
            cls._jwks_cache_time = datetime.utcnow()
            return cls._jwks_cache
    
    @classmethod
    async def validate_token(cls, token: str) -> Dict[str, Any]:
        """
        Validate JWT token from OIDC provider.
        
        Args:
            token: JWT access token
            
        Returns:
            Decoded token claims
            
        Raises:
            JWTError: If token is invalid
        """
        try:
            # Get JWKS from provider
            jwks = await cls.get_jwks()
            
            # Decode without verification first to get header
            unverified_header = jwt.get_unverified_header(token)
            
            # Find the right key
            rsa_key = {}
            for key in jwks.get("keys", []):
                if key["kid"] == unverified_header["kid"]:
                    rsa_key = {
                        "kty": key["kty"],
                        "kid": key["kid"],
                        "use": key["use"],
                        "n": key["n"],
                        "e": key["e"]
                    }
                    break
            
            if not rsa_key:
                raise JWTError("Unable to find appropriate key")
            
            # Verify and decode token
            payload = jwt.decode(
                token,
                rsa_key,
                algorithms=[settings.jwt_algorithm],
                audience=settings.oidc_audience,
                issuer=settings.oidc_issuer
            )
            
            return payload
            
        except JWTError as e:
            raise JWTError(f"Token validation failed: {str(e)}")
    
    @classmethod
    def decode_token_unsafe(cls, token: str) -> Dict[str, Any]:
        """
        Decode token without verification (for development/testing only).
        
        Args:
            token: JWT token
            
        Returns:
            Decoded token claims
        """
        return jwt.get_unverified_claims(token)

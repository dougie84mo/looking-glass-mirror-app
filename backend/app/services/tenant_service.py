from typing import Dict, Any, Optional
from app.db.repositories.tenant_repo import TenantRepository
from app.db.repositories.location_repo import LocationRepository
from motor.motor_asyncio import AsyncIOMotorDatabase


class TenantService:
    """Service for tenant and location management."""
    
    def __init__(self, database: AsyncIOMotorDatabase):
        self.db = database
        self.tenant_repo = TenantRepository(database)
        self.location_repo = LocationRepository(database)
    
    async def create_tenant(
        self,
        business_name: str,
        business_type: str,
        logo_url: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Create a new tenant.
        
        Args:
            business_name: Business name
            business_type: Type of business (barber/salon/spa)
            logo_url: Optional logo URL
            
        Returns:
            Created tenant data
        """
        tenant_data = {
            "business_name": business_name,
            "business_type": business_type,
            "logo_url": logo_url,
            "settings": {
                "tax_rate": 0.0,
                "tip_presets": [0.15, 0.18, 0.20],
                "receipt_footer": "Thank you for your business!",
                "portfolio_retention_days": 90
            },
            "plan": "starter",
            "device_limit": 1
        }
        
        tenant_id = await self.tenant_repo.create(tenant_data)
        tenant = await self.tenant_repo.find_by_id(tenant_id)
        
        return tenant
    
    async def update_tenant(
        self,
        tenant_id: str,
        business_name: Optional[str] = None,
        business_type: Optional[str] = None,
        logo_url: Optional[str] = None
    ) -> Optional[Dict[str, Any]]:
        """Update tenant information."""
        update_data = {}
        
        if business_name:
            update_data["business_name"] = business_name
        if business_type:
            update_data["business_type"] = business_type
        if logo_url is not None:
            update_data["logo_url"] = logo_url
        
        if not update_data:
            return None
        
        await self.tenant_repo.update(tenant_id, update_data)
        return await self.tenant_repo.find_by_id(tenant_id)
    
    async def update_business_settings(
        self,
        tenant_id: str,
        settings: Dict[str, Any]
    ) -> Optional[Dict[str, Any]]:
        """Update tenant business settings."""
        tenant = await self.tenant_repo.find_by_id(tenant_id)
        if not tenant:
            return None
        
        current_settings = tenant.get("settings", {})
        current_settings.update(settings)
        
        await self.tenant_repo.update(tenant_id, {"settings": current_settings})
        return await self.tenant_repo.find_by_id(tenant_id)
    
    async def create_location(
        self,
        tenant_id: str,
        name: str,
        address: Dict[str, str],
        phone_number: str,
        timezone: str = "America/New_York"
    ) -> Dict[str, Any]:
        """Create a new location for tenant."""
        location_data = {
            "tenant_id": tenant_id,
            "name": name,
            "address": address,
            "phone_number": phone_number,
            "timezone": timezone,
            "is_active": True
        }
        
        location_id = await self.location_repo.create(location_data)
        location = await self.location_repo.find_by_id(location_id)
        
        return location

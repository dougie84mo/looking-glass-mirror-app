"""Onboarding service for new tenant setup."""
from typing import Dict, Any, Tuple, Optional
from motor.motor_asyncio import AsyncIOMotorDatabase
from app.db.repositories.tenant_repo import TenantRepository
from app.db.repositories.location_repo import LocationRepository
from app.db.repositories.user_repo import UserRepository
from app.models.tenant import Tenant, TenantSettings
from app.models.location import Location, Address
from app.models.user import User, Role


class OnboardingService:
    """Service for handling tenant onboarding flow."""
    
    def __init__(self, db: AsyncIOMotorDatabase):
        self.db = db
        self.tenant_repo = TenantRepository(db)
        self.location_repo = LocationRepository(db)
        self.user_repo = UserRepository(db)
    
    async def complete_onboarding(
        self,
        user_id: str,
        input_data: Dict[str, Any]
    ) -> Tuple[Optional[Dict[str, Any]], Optional[Dict[str, Any]], Optional[str]]:
        """
        Complete onboarding for a new user.
        
        Args:
            user_id: ID of the user completing onboarding
            input_data: Onboarding data including business and location info
            
        Returns:
            Tuple of (tenant, user, error_message)
        """
        try:
            # Verify user exists and hasn't completed onboarding
            user = await self.user_repo.find_by_id(user_id)
            if not user:
                return None, None, "User not found"
            
            if user.get("onboarding_completed"):
                return None, None, "Onboarding already completed"
            
            # Device limits by plan
            device_limits = {
                "STARTER": 1,
                "PRO": 5,
                "ENTERPRISE": 25
            }
            
            # Create tenant
            tenant_data = Tenant(
                business_name=input_data["businessName"],
                business_type=input_data["businessType"],
                logo_url=input_data.get("logoUrl"),
                settings=TenantSettings(
                    tax_rate=0.0,
                    tip_presets=[0.15, 0.18, 0.20],
                    receipt_footer="Thank you for your business!",
                    portfolio_retention_days=90
                ),
                plan=input_data["plan"],
                device_limit=device_limits.get(input_data["plan"], 1),
                subscription_id=None
            )
            
            created_tenant = await self.tenant_repo.create(tenant_data.model_dump(by_alias=True, exclude={"id"}))
            tenant_id = str(created_tenant["_id"])
            
            # Create first location
            location_data = Location(
                tenant_id=tenant_id,
                name=input_data["locationName"],
                address=Address(
                    street=input_data["locationStreet"],
                    city=input_data["locationCity"],
                    state=input_data["locationState"],
                    zip=input_data["locationZip"]
                ),
                phone_number=input_data["locationPhone"],
                timezone=input_data.get("timezone", "America/New_York"),
                is_active=True
            )
            
            created_location = await self.location_repo.create(location_data.model_dump(by_alias=True, exclude={"id"}))
            location_id = str(created_location["_id"])
            
            # Update user: associate with tenant, set as owner, mark onboarding complete
            updated_user = await self.user_repo.update(
                user_id,
                {
                    "tenant_id": tenant_id,
                    "role": Role.OWNER.value,
                    "location_ids": [location_id],
                    "onboarding_completed": True,
                    "invite_status": "accepted"
                }
            )
            
            # Queue welcome email via Celery
            try:
                from app.tasks.email_tasks import send_welcome_email
                send_welcome_email.delay(updated_user["email"], updated_user["name"])
            except Exception as e:
                print(f"Failed to queue welcome email: {e}")
            
            return created_tenant, updated_user, None
            
        except Exception as e:
            return None, None, str(e)

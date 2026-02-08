"""Billing service for Stripe subscription management."""
from typing import Dict, Any, Optional, List
from motor.motor_asyncio import AsyncIOMotorDatabase
import stripe
from app.config import settings
from app.db.repositories.tenant_repo import TenantRepository
from app.models.subscription import SubscriptionPlan

# Initialize Stripe
stripe.api_key = settings.stripe_secret_key

# Plan mapping
PRICE_ID_MAP = {
    SubscriptionPlan.STARTER: settings.stripe_price_id_starter,
    SubscriptionPlan.PRO: settings.stripe_price_id_pro,
    SubscriptionPlan.ENTERPRISE: settings.stripe_price_id_enterprise,
}

DEVICE_LIMITS = {
    SubscriptionPlan.STARTER: 1,
    SubscriptionPlan.PRO: 5,
    SubscriptionPlan.ENTERPRISE: 25,
}


class BillingService:
    """Service for managing Stripe subscriptions."""
    
    def __init__(self, db: AsyncIOMotorDatabase):
        self.db = db
        self.tenant_repo = TenantRepository(db)
    
    async def create_subscription(
        self,
        tenant_id: str,
        plan: str,
        payment_method_id: str,
        customer_email: str
    ) -> Dict[str, Any]:
        """
        Create a Stripe subscription for a tenant.
        
        Args:
            tenant_id: Tenant ID
            plan: Subscription plan (STARTER, PRO, ENTERPRISE)
            payment_method_id: Stripe payment method ID
            customer_email: Customer email
            
        Returns:
            Subscription data dictionary
        """
        try:
            tenant = await self.tenant_repo.find_by_id(tenant_id)
            if not tenant:
                raise Exception("Tenant not found")
            
            # Create or get Stripe customer
            stripe_customer_id = tenant.get("stripe_customer_id")
            
            if not stripe_customer_id:
                customer = stripe.Customer.create(
                    email=customer_email,
                    payment_method=payment_method_id,
                    invoice_settings={
                        "default_payment_method": payment_method_id
                    },
                    metadata={
                        "tenant_id": tenant_id
                    }
                )
                stripe_customer_id = customer.id
            else:
                # Attach payment method to existing customer
                stripe.PaymentMethod.attach(
                    payment_method_id,
                    customer=stripe_customer_id
                )
                stripe.Customer.modify(
                    stripe_customer_id,
                    invoice_settings={
                        "default_payment_method": payment_method_id
                    }
                )
            
            # Create subscription
            subscription = stripe.Subscription.create(
                customer=stripe_customer_id,
                items=[{
                    "price": PRICE_ID_MAP.get(plan, settings.stripe_price_id_starter)
                }],
                metadata={
                    "tenant_id": tenant_id
                }
            )
            
            # Update tenant with subscription info
            await self.tenant_repo.update(tenant_id, {
                "stripe_customer_id": stripe_customer_id,
                "subscription_id": subscription.id,
                "plan": plan,
                "device_limit": DEVICE_LIMITS.get(plan, 1)
            })
            
            return {
                "id": subscription.id,
                "status": subscription.status,
                "current_period_end": subscription.current_period_end,
                "cancel_at_period_end": subscription.cancel_at_period_end
            }
            
        except stripe.error.StripeError as e:
            raise Exception(f"Stripe error: {str(e)}")
        except Exception as e:
            raise Exception(f"Failed to create subscription: {str(e)}")
    
    async def update_subscription(
        self,
        tenant_id: str,
        new_plan: str
    ) -> Dict[str, Any]:
        """
        Update subscription plan.
        
        Args:
            tenant_id: Tenant ID
            new_plan: New subscription plan
            
        Returns:
            Updated subscription data
        """
        try:
            tenant = await self.tenant_repo.find_by_id(tenant_id)
            if not tenant:
                raise Exception("Tenant not found")
            
            subscription_id = tenant.get("subscription_id")
            if not subscription_id:
                raise Exception("No active subscription")
            
            # Get current subscription
            subscription = stripe.Subscription.retrieve(subscription_id)
            
            # Update subscription item
            stripe.Subscription.modify(
                subscription_id,
                items=[{
                    "id": subscription["items"]["data"][0].id,
                    "price": PRICE_ID_MAP.get(new_plan, settings.stripe_price_id_starter)
                }],
                proration_behavior="always_invoice"
            )
            
            # Update tenant plan
            await self.tenant_repo.update(tenant_id, {
                "plan": new_plan,
                "device_limit": DEVICE_LIMITS.get(new_plan, 1)
            })
            
            updated_subscription = stripe.Subscription.retrieve(subscription_id)
            
            return {
                "id": updated_subscription.id,
                "status": updated_subscription.status,
                "current_period_end": updated_subscription.current_period_end,
                "cancel_at_period_end": updated_subscription.cancel_at_period_end
            }
            
        except stripe.error.StripeError as e:
            raise Exception(f"Stripe error: {str(e)}")
        except Exception as e:
            raise Exception(f"Failed to update subscription: {str(e)}")
    
    async def cancel_subscription(
        self,
        tenant_id: str
    ) -> Dict[str, Any]:
        """
        Cancel subscription at period end.
        
        Args:
            tenant_id: Tenant ID
            
        Returns:
            Cancelled subscription data
        """
        try:
            tenant = await self.tenant_repo.find_by_id(tenant_id)
            if not tenant:
                raise Exception("Tenant not found")
            
            subscription_id = tenant.get("subscription_id")
            if not subscription_id:
                raise Exception("No active subscription")
            
            # Cancel at period end
            subscription = stripe.Subscription.modify(
                subscription_id,
                cancel_at_period_end=True
            )
            
            return {
                "id": subscription.id,
                "status": subscription.status,
                "current_period_end": subscription.current_period_end,
                "cancel_at_period_end": subscription.cancel_at_period_end
            }
            
        except stripe.error.StripeError as e:
            raise Exception(f"Stripe error: {str(e)}")
        except Exception as e:
            raise Exception(f"Failed to cancel subscription: {str(e)}")
    
    async def get_invoices(
        self,
        tenant_id: str,
        limit: int = 12
    ) -> List[Dict[str, Any]]:
        """
        Get invoices for a tenant.
        
        Args:
            tenant_id: Tenant ID
            limit: Number of invoices to retrieve
            
        Returns:
            List of invoice dictionaries
        """
        try:
            tenant = await self.tenant_repo.find_by_id(tenant_id)
            if not tenant:
                raise Exception("Tenant not found")
            
            stripe_customer_id = tenant.get("stripe_customer_id")
            if not stripe_customer_id:
                return []
            
            invoices = stripe.Invoice.list(
                customer=stripe_customer_id,
                limit=limit
            )
            
            return [{
                "id": inv.id,
                "date": inv.created,
                "amount": inv.amount_paid / 100,  # Convert cents to dollars
                "status": inv.status,
                "pdf_url": inv.invoice_pdf
            } for inv in invoices.data]
            
        except stripe.error.StripeError as e:
            raise Exception(f"Stripe error: {str(e)}")
        except Exception as e:
            raise Exception(f"Failed to get invoices: {str(e)}")

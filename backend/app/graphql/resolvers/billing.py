"""GraphQL resolvers for billing."""
from ariadne import MutationType, QueryType
from app.graphql.context import GraphQLContext
from app.services.billing_service import BillingService
from typing import Any, Dict

mutation = MutationType()
query = QueryType()


@mutation.field("createSubscription")
async def resolve_create_subscription(
    obj: Any,
    info: Any,
    plan: str,
    paymentMethodId: str
) -> Dict[str, Any]:
    """Create a Stripe subscription for the current tenant."""
    context: GraphQLContext = info.context
    
    if not context.tenant_id or not context.user:
        return {
            "success": False,
            "subscription": None,
            "errors": [{"code": "UNAUTHORIZED", "message": "Not authenticated"}]
        }
    
    try:
        billing_service = BillingService(context.db)
        subscription_data = await billing_service.create_subscription(
            tenant_id=context.tenant_id,
            plan=plan,
            payment_method_id=paymentMethodId,
            customer_email=context.user["email"]
        )
        
        return {
            "success": True,
            "subscription": {
                "id": subscription_data["id"],
                "plan": plan,
                "status": subscription_data["status"],
                "currentPeriodEnd": str(subscription_data["current_period_end"]),
                "cancelAtPeriodEnd": subscription_data["cancel_at_period_end"]
            },
            "errors": []
        }
        
    except Exception as e:
        return {
            "success": False,
            "subscription": None,
            "errors": [{"code": "BILLING_ERROR", "message": str(e)}]
        }


@mutation.field("updateSubscription")
async def resolve_update_subscription(
    obj: Any,
    info: Any,
    plan: str
) -> Dict[str, Any]:
    """Update subscription plan."""
    context: GraphQLContext = info.context
    
    if not context.tenant_id:
        return {
            "success": False,
            "subscription": None,
            "errors": [{"code": "UNAUTHORIZED", "message": "Not authenticated"}]
        }
    
    try:
        billing_service = BillingService(context.db)
        subscription_data = await billing_service.update_subscription(
            tenant_id=context.tenant_id,
            new_plan=plan
        )
        
        return {
            "success": True,
            "subscription": {
                "id": subscription_data["id"],
                "plan": plan,
                "status": subscription_data["status"],
                "currentPeriodEnd": str(subscription_data["current_period_end"]),
                "cancelAtPeriodEnd": subscription_data["cancel_at_period_end"]
            },
            "errors": []
        }
        
    except Exception as e:
        return {
            "success": False,
            "subscription": None,
            "errors": [{"code": "BILLING_ERROR", "message": str(e)}]
        }


@mutation.field("cancelSubscription")
async def resolve_cancel_subscription(
    obj: Any,
    info: Any
) -> Dict[str, Any]:
    """Cancel subscription at period end."""
    context: GraphQLContext = info.context
    
    if not context.tenant_id:
        return {
            "success": False,
            "subscription": None,
            "errors": [{"code": "UNAUTHORIZED", "message": "Not authenticated"}]
        }
    
    try:
        billing_service = BillingService(context.db)
        subscription_data = await billing_service.cancel_subscription(
            tenant_id=context.tenant_id
        )
        
        return {
            "success": True,
            "subscription": {
                "id": subscription_data["id"],
                "status": subscription_data["status"],
                "currentPeriodEnd": str(subscription_data["current_period_end"]),
                "cancelAtPeriodEnd": subscription_data["cancel_at_period_end"]
            },
            "errors": []
        }
        
    except Exception as e:
        return {
            "success": False,
            "subscription": None,
            "errors": [{"code": "BILLING_ERROR", "message": str(e)}]
        }


@query.field("invoices")
async def resolve_invoices(obj: Any, info: Any) -> list:
    """Get invoices for current tenant."""
    context: GraphQLContext = info.context
    
    if not context.tenant_id:
        raise Exception("Not authenticated")
    
    try:
        billing_service = BillingService(context.db)
        invoices = await billing_service.get_invoices(context.tenant_id)
        return invoices
        
    except Exception as e:
        print(f"Failed to get invoices: {e}")
        return []

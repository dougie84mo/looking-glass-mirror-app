from app.tasks.celery_app import celery_app
from app.db.mongodb import mongodb
from app.db.repositories.tenant_repo import TenantRepository
from app.db.repositories.user_repo import UserRepository
import stripe
from app.config import settings

# Configure Stripe
stripe.api_key = settings.stripe_secret_key


@celery_app.task(name="process_stripe_webhook")
async def process_stripe_webhook(event_data: dict) -> dict:
    """
    Process Stripe webhook events.
    
    Handles subscription updates, payment successes, and failures.
    
    Args:
        event_data: Stripe event payload
        
    Returns:
        Result dict with processing status
    """
    try:
        event_type = event_data.get("type")
        
        if event_type == "customer.subscription.updated":
            subscription = event_data["data"]["object"]
            await handle_subscription_updated(subscription)
            
        elif event_type == "customer.subscription.deleted":
            subscription = event_data["data"]["object"]
            await handle_subscription_deleted(subscription)
            
        elif event_type == "invoice.payment_succeeded":
            invoice = event_data["data"]["object"]
            await handle_payment_succeeded(invoice)
            
        elif event_type == "invoice.payment_failed":
            invoice = event_data["data"]["object"]
            await handle_payment_failed(invoice)
        
        return {"success": True, "event_type": event_type}
        
    except Exception as e:
        return {"success": False, "error": str(e)}


async def handle_subscription_updated(subscription: dict) -> None:
    """Handle subscription update event."""
    tenant_id = subscription["metadata"].get("tenant_id")
    if not tenant_id:
        return
    
    tenant_repo = TenantRepository(mongodb.get_database())
    
    # Update tenant subscription status
    update_data = {
        "subscription_id": subscription["id"]
    }
    
    # If subscription was canceled
    if subscription.get("cancel_at_period_end"):
        update_data["subscription_cancel_at_period_end"] = True
    
    await tenant_repo.update(tenant_id, update_data)


async def handle_subscription_deleted(subscription: dict) -> None:
    """Handle subscription deletion event."""
    tenant_id = subscription["metadata"].get("tenant_id")
    if not tenant_id:
        return
    
    tenant_repo = TenantRepository(mongodb.get_database())
    user_repo = UserRepository(mongodb.get_database())
    
    # Mark tenant subscription as canceled
    await tenant_repo.update(tenant_id, {
        "subscription_id": None,
        "plan": "STARTER",
        "device_limit": 1
    })
    
    # TODO: Send notification to tenant owner
    # Get owner and send email
    users = await user_repo.find_by_tenant(tenant_id)
    owner = next((u for u in users if u.get("role") == "owner"), None)
    
    if owner:
        # Queue email notification
        # from app.tasks.email_tasks import send_subscription_canceled_email
        # send_subscription_canceled_email.delay(owner["email"], owner["name"])
        pass


async def handle_payment_succeeded(invoice: dict) -> None:
    """Handle successful payment event."""
    customer_id = invoice.get("customer")
    if not customer_id:
        return
    
    # Record successful payment
    # Log the invoice for record keeping
    print(f"Payment succeeded for customer {customer_id}, invoice {invoice['id']}")
    
    # TODO: Send receipt email
    # from app.tasks.email_tasks import send_receipt_email
    # send_receipt_email.delay(invoice["customer_email"], invoice["id"])


async def handle_payment_failed(invoice: dict) -> None:
    """Handle failed payment event."""
    customer_id = invoice.get("customer")
    if not customer_id:
        return
    
    # Find tenant by stripe customer ID
    tenant_repo = TenantRepository(mongodb.get_database())
    user_repo = UserRepository(mongodb.get_database())
    
    # Get all tenants and find matching stripe_customer_id
    # Note: In production, consider indexing stripe_customer_id
    tenants = await tenant_repo.find_many({"stripe_customer_id": customer_id}, limit=1)
    
    if tenants:
        tenant = tenants[0]
        tenant_id = str(tenant["_id"])
        
        # Get owner
        users = await user_repo.find_by_tenant(tenant_id)
        owner = next((u for u in users if u.get("role") == "owner"), None)
        
        if owner:
            # Queue payment failed email
            # from app.tasks.email_tasks import send_payment_failed_email
            # send_payment_failed_email.delay(
            #     owner["email"],
            #     owner["name"],
            #     tenant.get("plan", "STARTER")
            # )
            print(f"Payment failed for tenant {tenant_id}, notifying {owner['email']}")


@celery_app.task(name="send_invite_email")
async def send_invite_email(user_id: str, invite_token: str) -> dict:
    """
    Send employee invitation email.
    
    Args:
        user_id: User ID
        invite_token: Invite token
        
    Returns:
        Result dict with sending status
    """
    try:
        user_repo = UserRepository(mongodb.get_database())
        user = await user_repo.find_by_id(user_id)
        
        if not user:
            return {"success": False, "error": "User not found"}
        
        # TODO: Send email via SendGrid
        # invite_url = f"https://app.smartmirror.com/invite/{invite_token}"
        # send_email(
        #     to=user["email"],
        #     subject="You've been invited to join Smart Mirror Fleet",
        #     body=f"Click here to accept: {invite_url}"
        # )
        
        return {"success": True, "email": user["email"]}
        
    except Exception as e:
        return {"success": False, "error": str(e)}

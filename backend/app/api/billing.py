"""Billing API endpoints for Stripe webhooks."""
from fastapi import APIRouter, Request, HTTPException
import stripe
from app.config import settings
from app.tasks.billing_webhooks import process_stripe_webhook

router = APIRouter()

# Configure Stripe
stripe.api_key = settings.stripe_secret_key


@router.post("/stripe/webhook")
async def stripe_webhook(request: Request):
    """
    Handle Stripe webhook events.
    
    Verifies webhook signature and queues event processing.
    """
    payload = await request.body()
    sig_header = request.headers.get("stripe-signature")
    
    if not sig_header:
        raise HTTPException(status_code=400, detail="Missing Stripe signature")
    
    try:
        # Verify webhook signature
        event = stripe.Webhook.construct_event(
            payload,
            sig_header,
            settings.stripe_webhook_secret
        )
        
        # Queue webhook processing in Celery
        # Note: Celery tasks need to be called with .delay() for async execution
        # For now, we'll process synchronously
        # In production, use: process_stripe_webhook.delay(event.to_dict())
        
        # Process event synchronously for now
        event_type = event["type"]
        
        print(f"Received Stripe webhook: {event_type}")
        
        # Import here to avoid circular dependency
        from app.tasks.billing_webhooks import (
            handle_subscription_updated,
            handle_subscription_deleted,
            handle_payment_succeeded,
            handle_payment_failed
        )
        
        if event_type == "customer.subscription.created":
            await handle_subscription_updated(event["data"]["object"])
        elif event_type == "customer.subscription.updated":
            await handle_subscription_updated(event["data"]["object"])
        elif event_type == "customer.subscription.deleted":
            await handle_subscription_deleted(event["data"]["object"])
        elif event_type == "invoice.payment_succeeded":
            await handle_payment_succeeded(event["data"]["object"])
        elif event_type == "invoice.payment_failed":
            await handle_payment_failed(event["data"]["object"])
        
        return {"status": "success", "event_type": event_type}
        
    except ValueError as e:
        # Invalid payload
        raise HTTPException(status_code=400, detail=f"Invalid payload: {str(e)}")
    except stripe.error.SignatureVerificationError as e:
        # Invalid signature
        raise HTTPException(status_code=400, detail=f"Invalid signature: {str(e)}")
    except Exception as e:
        # Other errors
        print(f"Webhook error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Webhook processing failed: {str(e)}")

"""Celery tasks for sending emails."""
from app.tasks.celery_app import celery_app
from app.services.email_service import email_service


@celery_app.task(bind=True, max_retries=3)
def send_welcome_email(self, user_email: str, user_name: str):
    """
    Send welcome email to new user.
    
    Args:
        user_email: User's email address
        user_name: User's name
    """
    try:
        success = email_service.send_welcome_email(user_email, user_name)
        if not success:
            raise Exception("Failed to send welcome email")
        return {"success": True, "email": user_email}
    except Exception as exc:
        # Retry with exponential backoff
        raise self.retry(exc=exc, countdown=60 * (2 ** self.request.retries))


@celery_app.task(bind=True, max_retries=3)
def send_invitation_email(
    self,
    user_email: str,
    inviter_name: str,
    business_name: str,
    invitation_link: str
):
    """
    Send employee invitation email.
    
    Args:
        user_email: Employee's email address
        inviter_name: Name of person sending invite
        business_name: Business name
        invitation_link: URL to accept invitation
    """
    try:
        success = email_service.send_invitation_email(
            user_email,
            inviter_name,
            business_name,
            invitation_link
        )
        if not success:
            raise Exception("Failed to send invitation email")
        return {"success": True, "email": user_email}
    except Exception as exc:
        raise self.retry(exc=exc, countdown=60 * (2 ** self.request.retries))


@celery_app.task(bind=True, max_retries=3)
def send_payment_failed_email(
    self,
    user_email: str,
    user_name: str,
    plan: str
):
    """
    Send payment failed notification.
    
    Args:
        user_email: User's email address
        user_name: User's name
        plan: Subscription plan
    """
    try:
        success = email_service.send_payment_failed_email(
            user_email,
            user_name,
            plan
        )
        if not success:
            raise Exception("Failed to send payment failed email")
        return {"success": True, "email": user_email}
    except Exception as exc:
        raise self.retry(exc=exc, countdown=60 * (2 ** self.request.retries))


@celery_app.task(bind=True, max_retries=3)
def send_device_offline_alert(
    self,
    user_email: str,
    device_name: str,
    location_name: str,
    offline_since: str
):
    """
    Send device offline alert.
    
    Args:
        user_email: User's email address
        device_name: Device name/serial
        location_name: Location name
        offline_since: Timestamp when device went offline
    """
    try:
        success = email_service.send_device_offline_alert(
            user_email,
            device_name,
            location_name,
            offline_since
        )
        if not success:
            raise Exception("Failed to send device offline alert")
        return {"success": True, "email": user_email}
    except Exception as exc:
        raise self.retry(exc=exc, countdown=60 * (2 ** self.request.retries))


@celery_app.task(bind=True, max_retries=3)
def send_trial_ending_email(
    self,
    user_email: str,
    user_name: str,
    trial_end_date: str
):
    """
    Send trial ending reminder.
    
    Args:
        user_email: User's email address
        user_name: User's name
        trial_end_date: Date when trial ends
    """
    try:
        success = email_service.send_trial_ending_email(
            user_email,
            user_name,
            trial_end_date
        )
        if not success:
            raise Exception("Failed to send trial ending email")
        return {"success": True, "email": user_email}
    except Exception as exc:
        raise self.retry(exc=exc, countdown=60 * (2 ** self.request.retries))

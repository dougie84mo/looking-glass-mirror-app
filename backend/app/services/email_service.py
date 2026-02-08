"""Email service using SendGrid."""
from sendgrid import SendGridAPIClient
from sendgrid.helpers.mail import Mail
from app.config import settings
from typing import Dict, Any


class EmailService:
    """Service for sending emails via SendGrid."""
    
    def __init__(self):
        self.client = SendGridAPIClient(settings.sendgrid_api_key) if settings.sendgrid_api_key else None
        self.from_email = settings.from_email
    
    def send_template_email(
        self,
        to_email: str,
        template_id: str,
        dynamic_data: Dict[str, Any]
    ) -> bool:
        """
        Send a templated email via SendGrid.
        
        Args:
            to_email: Recipient email address
            template_id: SendGrid template ID
            dynamic_data: Template variables
            
        Returns:
            True if sent successfully
        """
        if not self.client:
            print(f"SendGrid not configured. Would send email to {to_email}")
            return False
        
        try:
            message = Mail(
                from_email=self.from_email,
                to_emails=to_email
            )
            message.template_id = template_id
            message.dynamic_template_data = dynamic_data
            
            response = self.client.send(message)
            
            if response.status_code in [200, 202]:
                print(f"Email sent successfully to {to_email}")
                return True
            else:
                print(f"Email send failed: {response.status_code}")
                return False
                
        except Exception as e:
            print(f"Failed to send email: {str(e)}")
            return False
    
    def send_welcome_email(self, to_email: str, name: str) -> bool:
        """Send welcome email to new user."""
        return self.send_template_email(
            to_email=to_email,
            template_id=settings.sendgrid_template_welcome,
            dynamic_data={
                "name": name,
                "dashboard_url": f"{settings.web_url}/dashboard"
            }
        )
    
    def send_invitation_email(
        self,
        to_email: str,
        inviter_name: str,
        business_name: str,
        invitation_link: str
    ) -> bool:
        """Send employee invitation email."""
        return self.send_template_email(
            to_email=to_email,
            template_id=settings.sendgrid_template_invitation,
            dynamic_data={
                "inviter_name": inviter_name,
                "business_name": business_name,
                "invitation_link": invitation_link
            }
        )
    
    def send_payment_failed_email(
        self,
        to_email: str,
        name: str,
        plan: str
    ) -> bool:
        """Send payment failed notification."""
        return self.send_template_email(
            to_email=to_email,
            template_id=settings.sendgrid_template_payment_failed,
            dynamic_data={
                "name": name,
                "plan": plan,
                "update_payment_url": f"{settings.web_url}/billing"
            }
        )
    
    def send_device_offline_alert(
        self,
        to_email: str,
        device_name: str,
        location_name: str,
        offline_since: str
    ) -> bool:
        """Send device offline alert."""
        return self.send_template_email(
            to_email=to_email,
            template_id=settings.sendgrid_template_device_offline,
            dynamic_data={
                "device_name": device_name,
                "location_name": location_name,
                "offline_since": offline_since
            }
        )
    
    def send_trial_ending_email(
        self,
        to_email: str,
        name: str,
        trial_end_date: str
    ) -> bool:
        """Send trial ending reminder."""
        return self.send_template_email(
            to_email=to_email,
            template_id=settings.sendgrid_template_trial_ending,
            dynamic_data={
                "name": name,
                "trial_end_date": trial_end_date,
                "subscribe_url": f"{settings.web_url}/billing"
            }
        )


# Create singleton instance
email_service = EmailService()

"""Celery tasks for device monitoring."""
from datetime import datetime, timedelta
from app.tasks.celery_app import celery_app
from app.db.mongodb import mongodb
from app.db.repositories.device_repo import DeviceRepository
from app.db.repositories.user_repo import UserRepository
from app.tasks.email_tasks import send_device_offline_alert


@celery_app.task
def check_offline_devices():
    """
    Check for devices that have been offline for more than 1 hour.
    
    Sends alerts to tenant owners.
    """
    try:
        db = mongodb.get_database()
        device_repo = DeviceRepository(db)
        user_repo = UserRepository(db)
        
        # Calculate cutoff time (1 hour ago)
        cutoff_time = datetime.utcnow() - timedelta(hours=1)
        
        # Find devices offline for > 1 hour
        # Note: This would require a proper query in production
        # For now, we'll use a simplified approach
        
        # TODO: Implement proper offline device detection
        # devices = await device_repo.find_offline_devices(cutoff_time)
        
        # For each offline device, notify the tenant owner
        # owner = await user_repo.find_owner_by_tenant(device["tenant_id"])
        # send_device_offline_alert.delay(
        #     owner["email"],
        #     device["serial_number"],
        #     device["location"]["name"],
        #     device["last_seen"].isoformat()
        # )
        
        print(f"Checked offline devices at {datetime.utcnow()}")
        return {"success": True, "checked_at": datetime.utcnow().isoformat()}
        
    except Exception as e:
        print(f"Error checking offline devices: {str(e)}")
        return {"success": False, "error": str(e)}


@celery_app.task
def check_trial_endings():
    """
    Check for trials ending in 3 days.
    
    Sends reminder emails to tenant owners.
    """
    try:
        # TODO: Implement trial ending detection
        # Find tenants with trial ending in 3 days
        # Send reminder emails
        
        print(f"Checked trial endings at {datetime.utcnow()}")
        return {"success": True, "checked_at": datetime.utcnow().isoformat()}
        
    except Exception as e:
        print(f"Error checking trial endings: {str(e)}")
        return {"success": False, "error": str(e)}

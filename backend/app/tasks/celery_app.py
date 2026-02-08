from celery import Celery
from celery.schedules import crontab
from app.config import settings

# Create Celery app
celery_app = Celery(
    "smart_mirror",
    broker=settings.redis_url,
    backend=settings.redis_url,
    include=[
        "app.tasks.device_commands",
        "app.tasks.billing_webhooks",
        "app.tasks.email_tasks",
        "app.tasks.device_monitoring",
    ],
)

# Celery configuration
celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    task_track_started=True,
    task_time_limit=300,  # 5 minutes
    task_soft_time_limit=240,  # 4 minutes
)

# Scheduled tasks (Celery Beat)
celery_app.conf.beat_schedule = {
    "check-offline-devices": {
        "task": "app.tasks.device_monitoring.check_offline_devices",
        "schedule": crontab(minute="*/15"),  # Every 15 minutes
    },
    "check-trial-endings": {
        "task": "app.tasks.device_monitoring.check_trial_endings",
        "schedule": crontab(hour="9", minute="0"),  # Daily at 9 AM UTC
    },
}

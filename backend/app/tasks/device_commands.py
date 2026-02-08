from app.tasks.celery_app import celery_app
from app.db.mongodb import mongodb
from app.db.repositories.device_command_repo import DeviceCommandRepository
from app.api.websocket import send_command_to_device
from app.utils.encryption import EncryptionService
import json
from datetime import datetime


@celery_app.task(name="deliver_device_command")
async def deliver_device_command(command_id: str) -> dict:
    """
    Deliver a device command via WebSocket.
    
    This task is called after a command is created to handle async delivery.
    
    Args:
        command_id: MongoDB ID of the command
        
    Returns:
        Result dict with success status
    """
    try:
        command_repo = DeviceCommandRepository(mongodb.get_database())
        
        # Get command details
        command = await command_repo.find_by_id(command_id)
        if not command:
            return {"success": False, "error": "Command not found"}
        
        device_id = command.get("device_id")
        
        # Prepare command payload
        payload = {
            "type": "command",
            "command_id": command_id,
            "command": command.get("command"),
            "reason": command.get("reason"),
            "timestamp": datetime.utcnow().isoformat(),
        }
        
        # TODO: Encrypt payload with device public key
        # encrypted_payload = EncryptionService.encrypt_command(
        #     json.dumps(payload),
        #     device.get("public_key")
        # )
        
        # Send command via WebSocket
        success = await send_command_to_device(device_id, payload)
        
        if success:
            # Update command status
            await command_repo.update(
                command_id,
                {
                    "status": "delivered",
                    "delivered_at": datetime.utcnow(),
                }
            )
            return {"success": True, "message": "Command delivered"}
        else:
            # Device offline or WebSocket disconnected
            return {"success": False, "error": "Device not connected"}
            
    except Exception as e:
        return {"success": False, "error": str(e)}


@celery_app.task(name="retry_failed_commands")
async def retry_failed_commands() -> dict:
    """
    Periodic task to retry failed command deliveries.
    
    Runs every 5 minutes to check for pending commands older than 1 minute.
    """
    try:
        command_repo = DeviceCommandRepository(mongodb.get_database())
        
        # Find pending commands
        # TODO: Implement query for old pending commands
        # commands = await command_repo.find_pending_old_commands(minutes=1)
        
        retried = 0
        # for command in commands:
        #     deliver_device_command.delay(command["_id"])
        #     retried += 1
        
        return {
            "success": True,
            "retried": retried,
        }
    except Exception as e:
        return {"success": False, "error": str(e)}

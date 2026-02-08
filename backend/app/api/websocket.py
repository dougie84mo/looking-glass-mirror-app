from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from typing import Dict
from app.db.mongodb import mongodb
from app.db.repositories.device_repo import DeviceRepository
import json

router = APIRouter()

# Active WebSocket connections: device_id -> WebSocket
active_connections: Dict[str, WebSocket] = {}


@router.websocket("/{device_id}/stream")
async def device_websocket(websocket: WebSocket, device_id: str):
    """
    WebSocket endpoint for device command delivery.
    
    Devices maintain a long-lived WebSocket connection to receive commands.
    """
    await websocket.accept()
    
    # Verify device exists
    device_repo = DeviceRepository(mongodb.get_database())
    device = await device_repo.find_by_device_id(device_id)
    
    if not device:
        await websocket.close(code=1008, reason="Device not found")
        return
    
    # Register connection
    active_connections[device_id] = websocket
    print(f"Device {device_id} connected via WebSocket")
    
    # Update device status to online
    await device_repo.update(device["_id"], {"status": "online"})
    
    try:
        while True:
            # Receive messages from device (acknowledgments, status updates)
            data = await websocket.receive_text()
            message = json.loads(data)
            
            # Handle different message types
            if message.get("type") == "ping":
                await websocket.send_text(json.dumps({"type": "pong"}))
            
            elif message.get("type") == "command_ack":
                # Device acknowledges command received
                print(f"Device {device_id} acknowledged command: {message.get('command_id')}")
            
            elif message.get("type") == "command_result":
                # Device reports command execution result
                print(f"Device {device_id} command result: {message.get('status')}")
                # TODO: Update command status in database
    
    except WebSocketDisconnect:
        print(f"Device {device_id} disconnected")
        
        # Remove from active connections
        if device_id in active_connections:
            del active_connections[device_id]
        
        # Update device status to offline
        await device_repo.update(device["_id"], {"status": "offline"})


async def send_command_to_device(device_id: str, command: dict) -> bool:
    """
    Send command to device via WebSocket.
    
    Args:
        device_id: Target device ID
        command: Command data
        
    Returns:
        True if sent successfully, False otherwise
    """
    if device_id not in active_connections:
        return False
    
    websocket = active_connections[device_id]
    
    try:
        await websocket.send_text(json.dumps(command))
        return True
    except Exception as e:
        print(f"Failed to send command to device {device_id}: {e}")
        return False

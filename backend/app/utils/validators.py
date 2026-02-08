import re
from typing import Optional


def validate_device_id(device_id: str) -> bool:
    """
    Validate device ID format.
    
    Args:
        device_id: Device identifier
        
    Returns:
        True if valid, False otherwise
    """
    # Format: SM-XXXXXXXXXXXXX (2-3 letters, dash, alphanumeric)
    pattern = r'^[A-Z]{2,3}-[A-Z0-9]{10,20}$'
    return bool(re.match(pattern, device_id))


def validate_phone_number(phone: str) -> bool:
    """
    Validate phone number format.
    
    Args:
        phone: Phone number
        
    Returns:
        True if valid, False otherwise
    """
    # Remove common separators
    cleaned = re.sub(r'[\s\-\(\)\.]', '', phone)
    
    # Check if 10-15 digits
    return bool(re.match(r'^\+?[0-9]{10,15}$', cleaned))


def sanitize_string(value: str, max_length: Optional[int] = None) -> str:
    """
    Sanitize user input string.
    
    Args:
        value: Input string
        max_length: Maximum length (optional)
        
    Returns:
        Sanitized string
    """
    # Remove control characters
    sanitized = re.sub(r'[\x00-\x1f\x7f-\x9f]', '', value)
    
    # Trim whitespace
    sanitized = sanitized.strip()
    
    # Truncate if needed
    if max_length and len(sanitized) > max_length:
        sanitized = sanitized[:max_length]
    
    return sanitized


def validate_firmware_version(version: str) -> bool:
    """
    Validate firmware version format (semantic versioning).
    
    Args:
        version: Version string
        
    Returns:
        True if valid, False otherwise
    """
    pattern = r'^\d+\.\d+\.\d+(-[a-zA-Z0-9\-]+)?$'
    return bool(re.match(pattern, version))

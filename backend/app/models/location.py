from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from bson import ObjectId


class Address(BaseModel):
    """Physical address model."""
    street: str = Field(min_length=1, max_length=200)
    city: str = Field(min_length=1, max_length=100)
    state: str = Field(min_length=2, max_length=2)
    zip: str = Field(min_length=5, max_length=10)


class Location(BaseModel):
    """Business location model."""
    id: Optional[str] = Field(default=None, alias="_id")
    tenant_id: str
    name: str = Field(min_length=1, max_length=200)
    address: Address
    phone_number: str = Field(min_length=10, max_length=20)
    timezone: str = Field(default="America/New_York")
    is_active: bool = Field(default=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        populate_by_name = True
        json_encoders = {ObjectId: str, datetime: lambda v: v.isoformat()}
        json_schema_extra = {
            "example": {
                "tenant_id": "507f1f77bcf86cd799439011",
                "name": "Downtown Location",
                "address": {
                    "street": "123 Main St",
                    "city": "New York",
                    "state": "NY",
                    "zip": "10001"
                },
                "phone_number": "555-123-4567",
                "timezone": "America/New_York"
            }
        }

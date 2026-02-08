from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from typing import Optional
from app.config import settings


class MongoDB:
    """MongoDB connection manager using Motor async driver."""
    
    client: Optional[AsyncIOMotorClient] = None
    database: Optional[AsyncIOMotorDatabase] = None
    
    @classmethod
    async def connect(cls) -> None:
        """Connect to MongoDB."""
        cls.client = AsyncIOMotorClient(settings.mongodb_uri)
        cls.database = cls.client[settings.mongodb_db_name]
        print(f"Connected to MongoDB: {settings.mongodb_db_name}")
    
    @classmethod
    async def disconnect(cls) -> None:
        """Disconnect from MongoDB."""
        if cls.client:
            cls.client.close()
            print("Disconnected from MongoDB")
    
    @classmethod
    def get_database(cls) -> AsyncIOMotorDatabase:
        """Get database instance."""
        if cls.database is None:
            raise RuntimeError("Database not initialized. Call connect() first.")
        return cls.database
    
    @classmethod
    async def create_indexes(cls) -> None:
        """Create database indexes for optimal performance."""
        db = cls.get_database()
        
        # Tenants indexes
        await db.tenants.create_index("businessName")
        await db.tenants.create_index("subscriptionId")
        
        # Users indexes
        await db.users.create_index("tenantId")
        await db.users.create_index("oidcSub", unique=True)
        await db.users.create_index("email")
        await db.users.create_index("inviteToken", sparse=True)
        
        # Locations indexes
        await db.locations.create_index("tenantId")
        await db.locations.create_index([("tenantId", 1), ("isActive", 1)])
        
        # Devices indexes
        await db.devices.create_index("deviceId", unique=True)
        await db.devices.create_index("tenantId", sparse=True)
        await db.devices.create_index("locationId", sparse=True)
        await db.devices.create_index([("tenantId", 1), ("status", 1)])
        await db.devices.create_index("status")
        
        # DeviceCommands indexes
        await db.device_commands.create_index("deviceId")
        await db.device_commands.create_index("issuedBy")
        await db.device_commands.create_index([("deviceId", 1), ("createdAt", -1)])
        await db.device_commands.create_index("status")
        
        # Services indexes
        await db.services.create_index("tenantId")
        await db.services.create_index("locationId", sparse=True)
        await db.services.create_index([("tenantId", 1), ("isActive", 1)])
        
        # Subscriptions indexes
        await db.subscriptions.create_index("tenantId", unique=True)
        await db.subscriptions.create_index("stripeCustomerId")
        await db.subscriptions.create_index("stripeSubscriptionId")
        
        print("Database indexes created successfully")


# Global database instance
mongodb = MongoDB()

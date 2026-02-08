from motor.motor_asyncio import AsyncIOMotorDatabase, AsyncIOMotorCollection
from typing import TypeVar, Generic, Optional, List, Dict, Any
from bson import ObjectId
from datetime import datetime

T = TypeVar('T')


class BaseRepository(Generic[T]):
    """Base repository with common CRUD operations."""
    
    def __init__(self, database: AsyncIOMotorDatabase, collection_name: str):
        """
        Initialize repository.
        
        Args:
            database: MongoDB database instance
            collection_name: Name of the collection
        """
        self.db = database
        self.collection: AsyncIOMotorCollection = database[collection_name]
    
    async def create(self, data: Dict[str, Any]) -> str:
        """
        Create a new document.
        
        Args:
            data: Document data
            
        Returns:
            Created document ID
        """
        data['created_at'] = datetime.utcnow()
        data['updated_at'] = datetime.utcnow()
        result = await self.collection.insert_one(data)
        return str(result.inserted_id)
    
    async def find_by_id(self, doc_id: str) -> Optional[Dict[str, Any]]:
        """
        Find document by ID.
        
        Args:
            doc_id: Document ID
            
        Returns:
            Document data or None
        """
        try:
            doc = await self.collection.find_one({"_id": ObjectId(doc_id)})
            if doc:
                doc['_id'] = str(doc['_id'])
                # Also set 'id' field for GraphQL
                doc['id'] = doc['_id']
            return doc
        except Exception:
            return None
    
    async def find_one(self, query: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """
        Find one document matching query.
        
        Args:
            query: MongoDB query
            
        Returns:
            Document data or None
        """
        doc = await self.collection.find_one(query)
        if doc:
            doc['_id'] = str(doc['_id'])
            # Also set 'id' field for GraphQL
            doc['id'] = doc['_id']
        return doc
    
    async def find_many(
        self,
        query: Dict[str, Any],
        limit: Optional[int] = None,
        skip: Optional[int] = None,
        sort: Optional[List[tuple]] = None
    ) -> List[Dict[str, Any]]:
        """
        Find multiple documents matching query.
        
        Args:
            query: MongoDB query
            limit: Maximum number of documents
            skip: Number of documents to skip
            sort: Sort specification
            
        Returns:
            List of documents
        """
        cursor = self.collection.find(query)
        
        if sort:
            cursor = cursor.sort(sort)
        if skip:
            cursor = cursor.skip(skip)
        if limit:
            cursor = cursor.limit(limit)
        
        docs = await cursor.to_list(length=limit)
        for doc in docs:
            # Convert ObjectId to string for GraphQL
            if '_id' in doc:
                doc['_id'] = str(doc['_id'])
                # Also set 'id' field for GraphQL
                doc['id'] = doc['_id']
        
        return docs
    
    async def update(self, doc_id: str, data: Dict[str, Any]) -> bool:
        """
        Update document by ID.
        
        Args:
            doc_id: Document ID
            data: Update data
            
        Returns:
            True if updated, False otherwise
        """
        try:
            data['updated_at'] = datetime.utcnow()
            result = await self.collection.update_one(
                {"_id": ObjectId(doc_id)},
                {"$set": data}
            )
            return result.modified_count > 0
        except Exception:
            return False
    
    async def delete(self, doc_id: str) -> bool:
        """
        Delete document by ID.
        
        Args:
            doc_id: Document ID
            
        Returns:
            True if deleted, False otherwise
        """
        try:
            result = await self.collection.delete_one({"_id": ObjectId(doc_id)})
            return result.deleted_count > 0
        except Exception:
            return False
    
    async def count(self, query: Dict[str, Any]) -> int:
        """
        Count documents matching query.
        
        Args:
            query: MongoDB query
            
        Returns:
            Number of documents
        """
        return await self.collection.count_documents(query)

"""
Database and Redis Configuration Module.
Provides SQLAlchemy engine, session maker, and Redis caching interface with in-memory fallback.
"""

import os
import json
import logging
from typing import Optional, Any
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

logger = logging.getLogger("demand_engine_db")

# PostgreSQL URL with SQLite fallback for initial seed / offline run
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "sqlite:///data/demand_forecasting.db"
)

# SQLite multi-thread connect_args
connect_args = {"check_same_thread": False} if "sqlite" in DATABASE_URL else {}

engine = create_engine(DATABASE_URL, connect_args=connect_args, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    """Dependency provider for FastAPI endpoint DB sessions."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Redis Cache Service with In-Memory Fallback
class CacheService:
    def __init__(self):
        self.redis_client = None
        self.memory_cache = {}
        redis_host = os.getenv("REDIS_HOST", "localhost")
        redis_port = int(os.getenv("REDIS_PORT", 6379))
        
        try:
            import redis
            self.redis_client = redis.Redis(host=redis_host, port=redis_port, db=0, socket_timeout=1)
            self.redis_client.ping()
            print(f"Connected to Redis cache at {redis_host}:{redis_port}")
        except Exception as e:
            print(f"Redis unavailable ({e}). Falling back to In-Memory Dictionary Cache.")
            self.redis_client = None

    def get(self, key: str) -> Optional[Any]:
        if self.redis_client:
            try:
                val = self.redis_client.get(key)
                return json.loads(val) if val else None
            except Exception:
                pass
        return self.memory_cache.get(key)

    def set(self, key: str, value: Any, ttl_seconds: int = 3600):
        if self.redis_client:
            try:
                self.redis_client.setex(key, ttl_seconds, json.dumps(value))
                return
            except Exception:
                pass
        self.memory_cache[key] = value

cache = CacheService()

from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlalchemy.orm import declarative_base
from app.core.config import settings

engine = create_async_engine(
    settings.async_database_url,
    pool_pre_ping=True, # Verifica si la conexión está viva antes de intentar usarla
    echo=False # Útil en True para debug mode, en producción debe ser False
)

AsyncSessionLocal = async_sessionmaker(
    engine, 
    class_=AsyncSession, 
    expire_on_commit=False
)

Base = declarative_base()

async def get_db():
    """Dependency para inyectar en FastAPI: gestiona la conexión para cada request"""
    async with AsyncSessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()

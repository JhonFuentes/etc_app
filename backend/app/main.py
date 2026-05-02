from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text

from app.core.config import settings
from app.db.session import get_db
from app.api.api import api_router

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    openapi_url=f"{settings.API_V1_STR}/openapi.json"
)

# Set all CORS enabled origins
if settings.BACKEND_CORS_ORIGINS:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[str(origin) for origin in settings.BACKEND_CORS_ORIGINS],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

# Añadimos todos nuestros endpoints bajo el prefijo configurado (/api/v1)
app.include_router(api_router, prefix=settings.API_V1_STR)

from fastapi import Request
from fastapi.responses import JSONResponse
from sqlalchemy.exc import SQLAlchemyError
import logging

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logging.error(f"Global error: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal Server Error", "message": str(exc)},
    )

@app.exception_handler(SQLAlchemyError)
async def sqlalchemy_exception_handler(request: Request, exc: SQLAlchemyError):
    logging.error(f"Database error: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=400,
        content={"detail": "Database Error", "message": "Error de integridad o restricción en la base de datos."},
    )

@app.get("/")
def root():
    return {"message": f"Welcome to {settings.PROJECT_NAME}!"}

@app.get("/health/db")
async def db_health_check(db: AsyncSession = Depends(get_db)):
    """Verifica el estado de la conexión a la base de datos"""
    try:
        # Ejecuta un query muy simple
        result = await db.execute(text("SELECT 1"))
        result.scalar() # Verifica que la respuesta sea un valor válido
        return {"status": "ok", "message": "Conexión a PostgreSQL: Exitosa"}
    except Exception as e:
        return {"status": "error", "message": f"Error conectando a PostgreSQL: {str(e)}"}

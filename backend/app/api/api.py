from fastapi import APIRouter

from app.api.endpoints import auth, users, admin, docente

api_router = APIRouter()
api_router.include_router(auth.router, tags=["auth"])
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(admin.router, prefix="/admin", tags=["admin"])
api_router.include_router(docente.router, prefix="/docente", tags=["docente"])

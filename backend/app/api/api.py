from fastapi import APIRouter

from app.api.endpoints import auth, users, admin, docente, estudiante, director

api_router = APIRouter()
api_router.include_router(auth.router, tags=["auth"])
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(admin.router, prefix="/admin", tags=["admin"])
api_router.include_router(director.router, prefix="/director", tags=["director"])
api_router.include_router(docente.router, prefix="/docente", tags=["docente"])
api_router.include_router(estudiante.router, prefix="/estudiante", tags=["estudiante"])

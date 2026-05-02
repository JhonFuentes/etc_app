from typing import Any
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.api.deps import get_current_user
from app.models.user import Usuario
from app.schemas.user import UsuarioCompletoResponse
from app.crud.crud_user import get_user_by_username

router = APIRouter()

@router.get("/me", response_model=UsuarioCompletoResponse)
async def read_current_user(
    current_user: Usuario = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """
    Obtiene la información del usuario logueado actualmente.
    """
    # Almacenamos el cache básico en 'current_user', pero si queremos toda 
    # la relación de persona y roles de manera segura, usamos nuestro crud:
    full_user = await get_user_by_username(db, username=current_user.username)
    return full_user

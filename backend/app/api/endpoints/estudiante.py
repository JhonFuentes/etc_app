from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.api.deps import get_current_user
from app.models.user import Usuario
from app.crud import crud_estudiante
from app.schemas.academic import MiHistorialResponse

router = APIRouter()

@router.get("/historial", response_model=List[MiHistorialResponse])
async def read_mi_historial(
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(get_current_user)
) -> Any:
    """Obtiene el historial académico, grupos, asistencias y calificaciones del estudiante logueado."""
    if not current_user.persona:
        raise HTTPException(status_code=400, detail="El usuario no tiene una persona asociada")
    
    try:
        return await crud_estudiante.get_mi_historial(db, current_user.persona.id)
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=400, detail=str(e))

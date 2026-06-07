from typing import Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.api.deps import get_current_user
from app.models.user import Usuario
from app.crud import crud_estudiante
from app.schemas.academic import MiHistorialResponse, CarreraBasicResponse

router = APIRouter()

@router.get("/carreras", response_model=List[CarreraBasicResponse])
async def read_mis_carreras(
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(get_current_user)
) -> Any:
    """Obtiene la lista de carreras activas del estudiante logueado."""
    if not current_user.persona:
        raise HTTPException(status_code=400, detail="El usuario no tiene una persona asociada")
    return await crud_estudiante.get_mis_carreras(db, current_user.persona.id)

@router.get("/historial", response_model=List[MiHistorialResponse])
async def read_mi_historial(
    carrera_id: Optional[int] = None,
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(get_current_user)
) -> Any:
    """Obtiene el historial académico, grupos, asistencias y calificaciones del estudiante logueado."""
    if not current_user.persona:
        raise HTTPException(status_code=400, detail="El usuario no tiene una persona asociada")
    
    try:
        return await crud_estudiante.get_mi_historial(db, current_user.persona.id, carrera_id)
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=400, detail=str(e))

# -------- SOLICITUDES DE HORAS PRÁCTICAS --------

from app.schemas.academic import SolicitudHorasResponse, SolicitudHorasCreate
from app.crud import crud_academic

@router.get("/practicas/solicitudes", response_model=List[SolicitudHorasResponse])
async def read_mis_solicitudes_practicas(
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(get_current_user)
) -> Any:
    if not current_user.persona:
        raise HTTPException(status_code=400, detail="El usuario no tiene una persona asociada")
    return await crud_academic.get_solicitudes_estudiante(db, current_user.persona.id)

@router.post("/practicas/solicitudes", response_model=SolicitudHorasResponse)
async def create_solicitud_practicas(
    *,
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(get_current_user),
    obj_in: SolicitudHorasCreate
) -> Any:
    if not current_user.persona:
        raise HTTPException(status_code=400, detail="El usuario no tiene una persona asociada")
    return await crud_academic.create_solicitud_horas(db, current_user.persona.id, obj_in)

from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.api.deps import get_current_user
from app.models.user import Usuario
from app.crud import crud_docente
from app.schemas.academic import (
    GrupoResponse, GrupoDocenteDetailResponse,
    EsquemaEvaluacionCreate, EsquemaEvaluacionResponse,
    CalificacionCreate, CalificacionResponse,
    AsistenciaCreate, AsistenciaResponse
)

router = APIRouter()

@router.get("/grupos", response_model=List[GrupoResponse])
async def read_docente_grupos(
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(get_current_user)
) -> Any:
    """Obtiene los grupos asignados al docente logueado."""
    if not current_user.persona:
        raise HTTPException(status_code=400, detail="El usuario no tiene una persona asociada")
    
    return await crud_docente.get_grupos_by_docente(db, current_user.persona.id)

@router.get("/grupos/{grupo_id}", response_model=GrupoDocenteDetailResponse)
async def read_grupo_detail(
    grupo_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(get_current_user)
) -> Any:
    """Obtiene el detalle de un grupo para el docente."""
    if not current_user.persona:
        raise HTTPException(status_code=400, detail="El usuario no tiene una persona asociada")
    
    grupo = await crud_docente.get_grupo_detail_for_teacher(db, grupo_id=grupo_id)
    if not grupo:
        raise HTTPException(status_code=404, detail="Grupo no encontrado")
    
    return grupo

@router.get("/estudiantes", response_model=List[Any])
async def read_docente_estudiantes(
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(get_current_user)
) -> Any:
    if not current_user.persona:
        raise HTTPException(status_code=400, detail="El usuario no tiene una persona asociada")
    
    return await crud_docente.get_all_students_by_teacher(db, docente_id=current_user.persona.id)

@router.post("/esquemas", response_model=EsquemaEvaluacionResponse)
async def create_esquema(
    obj_in: EsquemaEvaluacionCreate,
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(get_current_user)
) -> Any:
    """Crea un nuevo corte evaluativo."""
    return await crud_docente.create_esquema(db, obj_in)

@router.post("/calificaciones", response_model=CalificacionResponse)
async def upsert_calificacion(
    obj_in: CalificacionCreate,
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(get_current_user)
) -> Any:
    """Registra o actualiza una nota."""
    return await crud_docente.upsert_calificacion(db, obj_in)

@router.post("/asistencias", response_model=AsistenciaResponse)
async def registrar_asistencia(
    obj_in: AsistenciaCreate,
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(get_current_user)
) -> Any:
    """Registra o actualiza asistencia."""
    return await crud_docente.registrar_asistencia(db, obj_in)

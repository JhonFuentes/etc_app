from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.api.deps import get_current_user
from app.models.user import Usuario
from app.crud import crud_docente
from app.schemas.academic import (
    GrupoResponse, GrupoDocenteDetailResponse,
    EsquemaEvaluacionCreate, EsquemaEvaluacionUpdate, EsquemaEvaluacionResponse,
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
    try:
        return await crud_docente.create_esquema(db, obj_in)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.put("/esquemas/{esquema_id}", response_model=EsquemaEvaluacionResponse)
async def update_esquema(
    esquema_id: int,
    obj_in: EsquemaEvaluacionUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(get_current_user)
) -> Any:
    """Actualiza un corte evaluativo."""
    try:
        db_obj = await crud_docente.update_esquema(db, esquema_id, obj_in.model_dump(exclude_unset=True))
        if not db_obj:
            raise HTTPException(status_code=404, detail="Corte no encontrado")
        return db_obj
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.delete("/esquemas/{esquema_id}")
async def delete_esquema(
    esquema_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(get_current_user)
) -> Any:
    """Elimina un corte evaluativo."""
    success = await crud_docente.delete_esquema(db, esquema_id)
    if not success:
        raise HTTPException(status_code=404, detail="Corte no encontrado")
    return {"message": "Corte eliminado correctamente"}

@router.post("/calificaciones", response_model=CalificacionResponse)
async def upsert_calificacion(
    obj_in: CalificacionCreate,
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(get_current_user)
) -> Any:
    """Registra o actualiza una nota."""
    try:
        return await crud_docente.upsert_calificacion(db, obj_in)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/asistencias", response_model=AsistenciaResponse)
async def registrar_asistencia(
    obj_in: AsistenciaCreate,
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(get_current_user)
) -> Any:
    """Registra o actualiza asistencia."""
    return await crud_docente.registrar_asistencia(db, obj_in)

from pydantic import BaseModel
class AvanceRequest(BaseModel):
    comentario_avance: str
    materia_id: int
    modulo_id: int
    nuevo_nombre: str

@router.get("/grupos/{grupo_id}/opciones-avance")
async def get_opciones_avance(
    grupo_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(get_current_user)
) -> Any:
    """Obtiene módulos y materias de la carrera para avanzar el grupo."""
    return await crud_docente.get_opciones_avance(db, grupo_id)

@router.post("/grupos/{grupo_id}/avanzar")
async def avanzar_grupo(
    grupo_id: int,
    request: AvanceRequest,
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(get_current_user)
) -> Any:
    """Cierra el grupo actual y crea el del siguiente nivel."""
    if not current_user.persona:
        raise HTTPException(status_code=400, detail="El usuario no tiene una persona asociada")
    try:
        nuevo_grupo = await crud_docente.avanzar_grupo_manual(
            db, 
            grupo_id=grupo_id, 
            comentario=request.comentario_avance, 
            docente_id=current_user.persona.id,
            materia_id=request.materia_id,
            modulo_id=request.modulo_id,
            nuevo_nombre=request.nuevo_nombre
        )
        return {"message": "Avance realizado con éxito", "nuevo_grupo_id": nuevo_grupo.id}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

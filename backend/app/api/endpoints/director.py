from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.api.deps import get_current_director
from app.schemas.infrastructure import SedeResponse, AulaResponse
from app.schemas.academic import (
    PeriodoLectivoResponse, ModuloResponse, CarreraResponse, MateriaResponse, GrupoResponse,
    SolicitudHorasResponse, SolicitudHorasUpdate
)
from app.schemas.user import RolResponse, PersonaResponse, UsuariosPaginatedResponse
from app.crud import crud_infrastructure, crud_academic, crud_user

router = APIRouter()

# -------- USERS & ROLES --------

@router.get("/users", response_model=UsuariosPaginatedResponse)
async def read_users(
    skip: int = 0,
    limit: int = 10,
    db: AsyncSession = Depends(get_db),
    director: Any = Depends(get_current_director)
) -> Any:
    users = await crud_user.get_users(db, skip=skip, limit=limit)
    total = await crud_user.get_users_count(db)
    return {"items": users, "total": total}

@router.get("/roles", response_model=List[RolResponse])
async def read_roles(
    db: AsyncSession = Depends(get_db),
    director: Any = Depends(get_current_director)
) -> Any:
    return await crud_user.get_roles(db)

@router.get("/personas", response_model=List[PersonaResponse])
async def read_personas(
    db: AsyncSession = Depends(get_db),
    director: Any = Depends(get_current_director)
) -> Any:
    return await crud_user.get_personas(db)

# -------- INFRASTRUCTURE (Sedes y Aulas) --------

@router.get("/sedes", response_model=List[SedeResponse])
async def read_sedes(
    db: AsyncSession = Depends(get_db),
    director: Any = Depends(get_current_director)
) -> Any:
    return await crud_infrastructure.get_sedes(db)

@router.get("/aulas", response_model=List[AulaResponse])
async def read_aulas(
    db: AsyncSession = Depends(get_db),
    director: Any = Depends(get_current_director)
) -> Any:
    return await crud_infrastructure.get_aulas(db)

# -------- ACADEMIC PERIODS (Parámetros Globales) --------

@router.get("/periodos", response_model=List[PeriodoLectivoResponse])
async def read_periodos(
    db: AsyncSession = Depends(get_db),
    director: Any = Depends(get_current_director)
) -> Any:
    return await crud_academic.get_periodos(db)

@router.get("/modulos", response_model=List[ModuloResponse])
async def read_modulos(
    periodo_id: int = None,
    db: AsyncSession = Depends(get_db),
    director: Any = Depends(get_current_director)
) -> Any:
    return await crud_academic.get_modulos(db, periodo_id=periodo_id)

# -------- ACADEMIC MANAGEMENT (Carreras, Materias, Grupos) --------

@router.get("/carreras", response_model=List[CarreraResponse])
async def read_carreras(
    db: AsyncSession = Depends(get_db),
    director: Any = Depends(get_current_director)
) -> Any:
    return await crud_academic.get_carreras(db)

@router.get("/materias", response_model=List[MateriaResponse])
async def read_materias(
    db: AsyncSession = Depends(get_db),
    director: Any = Depends(get_current_director)
) -> Any:
    return await crud_academic.get_materias(db)

@router.get("/grupos", response_model=List[GrupoResponse])
async def read_grupos(
    db: AsyncSession = Depends(get_db),
    director: Any = Depends(get_current_director)
) -> Any:
    return await crud_academic.get_grupos(db)

# -------- SOLICITUDES DE HORAS PRÁCTICAS --------

@router.get("/practicas/solicitudes", response_model=List[SolicitudHorasResponse])
async def read_all_solicitudes_practicas(
    db: AsyncSession = Depends(get_db),
    director: Any = Depends(get_current_director)
) -> Any:
    return await crud_academic.get_all_solicitudes(db)

@router.put("/practicas/solicitudes/{solicitud_id}", response_model=SolicitudHorasResponse)
async def update_solicitud_practicas(
    solicitud_id: int,
    obj_in: SolicitudHorasUpdate,
    db: AsyncSession = Depends(get_db),
    director: Any = Depends(get_current_director)
) -> Any:
    # Obtenemos la persona del director logueado
    current_director_user = director
    director_id = current_director_user.persona.id if current_director_user.persona else None
    
    solicitud = await crud_academic.process_solicitud_horas(db, solicitud_id, director_id, obj_in)
    if not solicitud:
        raise HTTPException(status_code=404, detail="Solicitud no encontrada")
    return solicitud

from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.api.deps import get_current_admin
from app.schemas.infrastructure import SedeResponse, SedeCreate, SedeUpdate, AulaResponse, AulaCreate, AulaUpdate
from app.schemas.academic import (
    PeriodoLectivoResponse, PeriodoLectivoCreate, PeriodoLectivoUpdate,
    ModuloResponse, ModuloCreate, ModuloUpdate,
    CarreraResponse, CarreraCreate, CarreraUpdate,
    MateriaResponse, MateriaCreate, MateriaUpdate,
    GrupoResponse, GrupoCreate, GrupoUpdate
)
from app.schemas.user import UsuarioCompletoResponse, UsuariosPaginatedResponse, RolResponse, PersonaCreate, UsuarioCreate, PersonaResponse, UsuarioUpdate, UsuarioCreateFromPersona, PersonaUpdate
from app.crud import crud_infrastructure, crud_academic, crud_user

import psutil
import time

router = APIRouter()

@router.get("/health")
async def get_system_health(admin: Any = Depends(get_current_admin)) -> Any:
    """
    Obtiene métricas en tiempo real del servidor.
    """
    cpu_percent = psutil.cpu_percent(interval=1)
    memory = psutil.virtual_memory()
    disk = psutil.disk_usage('/')
    
    return {
        "cpu": cpu_percent,
        "ram": memory.percent,
        "ram_total": f"{memory.total / (1024**3):.2f} GB",
        "ram_used": f"{memory.used / (1024**3):.2f} GB",
        "ram_free": f"{memory.available / (1024**3):.2f} GB",
        "disk": disk.percent,
        "disk_total": f"{disk.total / (1024**3):.2f} GB",
        "disk_used": f"{disk.used / (1024**3):.2f} GB",
        "disk_free": f"{disk.free / (1024**3):.2f} GB",
        "uptime": f"{time.time() - psutil.boot_time():.0f}s",
        "apiStatus": "En línea",
        "dbConnection": "Saludable"
    }

# -------- USERS & ROLES --------

@router.get("/users", response_model=UsuariosPaginatedResponse)
async def read_users(
    skip: int = 0,
    limit: int = 10,
    db: AsyncSession = Depends(get_db),
    admin: Any = Depends(get_current_admin)
) -> Any:
    users = await crud_user.get_users(db, skip=skip, limit=limit)
    total = await crud_user.get_users_count(db)
    return {"items": users, "total": total}

@router.get("/roles", response_model=List[RolResponse])
async def read_roles(
    db: AsyncSession = Depends(get_db),
    admin: Any = Depends(get_current_admin)
) -> Any:
    return await crud_user.get_roles(db)

@router.get("/personas", response_model=List[PersonaResponse])
async def read_personas(
    db: AsyncSession = Depends(get_db),
    admin: Any = Depends(get_current_admin)
) -> Any:
    return await crud_user.get_personas(db)

@router.post("/users", response_model=UsuarioCompletoResponse)
async def create_user(
    *,
    db: AsyncSession = Depends(get_db),
    user_in: UsuarioCreate,
    persona_in: PersonaCreate,
    admin: Any = Depends(get_current_admin)
) -> Any:
    return await crud_user.create_user_with_persona(db, obj_in_user=user_in, obj_in_persona=persona_in)

@router.post("/users/from-persona", response_model=UsuarioCompletoResponse)
async def create_user_from_persona(
    *,
    db: AsyncSession = Depends(get_db),
    user_in: UsuarioCreateFromPersona,
    admin: Any = Depends(get_current_admin)
) -> Any:
    user = await crud_user.create_user_from_existing_persona(db, obj_in=user_in)
    if not user:
        raise HTTPException(status_code=400, detail="Persona not found or already has user")
    return user

from typing import Union

@router.post("/personas/bulk")
async def create_personas_bulk_endpoint(
    personas_in: List[PersonaCreate],
    db: AsyncSession = Depends(get_db),
    admin: Any = Depends(get_current_admin)
) -> Any:
    return await crud_user.create_personas_bulk(db, personas_in=personas_in)

@router.post("/personas", response_model=Union[UsuarioCompletoResponse, PersonaResponse])
async def create_persona(
    *,
    db: AsyncSession = Depends(get_db),
    persona_in: PersonaCreate,
    admin: Any = Depends(get_current_admin)
) -> Any:
    return await crud_user.create_persona_with_auto_user(db, obj_in_persona=persona_in)

@router.put("/personas/{persona_id}", response_model=PersonaResponse)
async def update_persona_endpoint(
    persona_id: int,
    persona_in: PersonaUpdate,
    db: AsyncSession = Depends(get_db),
    admin: Any = Depends(get_current_admin)
) -> Any:
    persona = await crud_user.update_persona(db, persona_id=persona_id, obj_in=persona_in)
    if not persona:
        raise HTTPException(status_code=404, detail="Persona not found")
    return persona

@router.put("/users/{user_id}", response_model=UsuarioCompletoResponse)
async def update_user_endpoint(
    user_id: int,
    user_in: UsuarioUpdate,
    db: AsyncSession = Depends(get_db),
    admin: Any = Depends(get_current_admin)
) -> Any:
    user = await crud_user.update_user(db, user_id=user_id, obj_in=user_in)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@router.delete("/users/{user_id}")
async def delete_user_endpoint(
    user_id: int,
    db: AsyncSession = Depends(get_db),
    admin: Any = Depends(get_current_admin)
) -> Any:
    success = await crud_user.delete_user(db, user_id=user_id)
    if not success:
        raise HTTPException(status_code=404, detail="User not found")
    return {"message": "User deleted successfully"}

# -------- INFRASTRUCTURE (Sedes y Aulas) --------

@router.get("/sedes", response_model=List[SedeResponse])
async def read_sedes(
    db: AsyncSession = Depends(get_db),
    admin: Any = Depends(get_current_admin)
) -> Any:
    return await crud_infrastructure.get_sedes(db)

@router.post("/sedes", response_model=SedeResponse)
async def create_sede(
    sede_in: SedeCreate,
    db: AsyncSession = Depends(get_db),
    admin: Any = Depends(get_current_admin)
) -> Any:
    return await crud_infrastructure.create_sede(db, obj_in=sede_in)

@router.put("/sedes/{sede_id}", response_model=SedeResponse)
async def update_sede(
    sede_id: int,
    sede_in: SedeUpdate,
    db: AsyncSession = Depends(get_db),
    admin: Any = Depends(get_current_admin)
) -> Any:
    sede = await crud_infrastructure.update_sede(db, sede_id=sede_id, obj_in=sede_in)
    if not sede: raise HTTPException(status_code=404, detail="Sede not found")
    return sede

@router.get("/aulas", response_model=List[AulaResponse])
async def read_aulas(
    db: AsyncSession = Depends(get_db),
    admin: Any = Depends(get_current_admin)
) -> Any:
    return await crud_infrastructure.get_aulas(db)
@router.post("/aulas", response_model=AulaResponse)
async def create_aula(
    aula_in: AulaCreate,
    sede_id: int = None,
    db: AsyncSession = Depends(get_db),
    admin: Any = Depends(get_current_admin)
) -> Any:
    return await crud_infrastructure.create_aula(db, obj_in=aula_in, sede_id=sede_id)

@router.put("/aulas/{aula_id}", response_model=AulaResponse)
async def update_aula(
    aula_id: int,
    aula_in: AulaUpdate,
    db: AsyncSession = Depends(get_db),
    admin: Any = Depends(get_current_admin)
) -> Any:
    aula = await crud_infrastructure.update_aula(db, aula_id=aula_id, obj_in=aula_in)
    if not aula: raise HTTPException(status_code=404, detail="Aula not found")
    return aula

# -------- ACADEMIC PERIODS (Parámetros Globales) --------

@router.get("/periodos", response_model=List[PeriodoLectivoResponse])
async def read_periodos(
    db: AsyncSession = Depends(get_db),
    admin: Any = Depends(get_current_admin)
) -> Any:
    return await crud_academic.get_periodos(db)
@router.post("/periodos", response_model=PeriodoLectivoResponse)
async def create_periodo(
    periodo_in: PeriodoLectivoCreate,
    db: AsyncSession = Depends(get_db),
    admin: Any = Depends(get_current_admin)
) -> Any:
    return await crud_academic.create_periodo(db, obj_in=periodo_in)

@router.put("/periodos/{periodo_id}", response_model=PeriodoLectivoResponse)
async def update_periodo(
    periodo_id: int,
    periodo_in: PeriodoLectivoUpdate,
    db: AsyncSession = Depends(get_db),
    admin: Any = Depends(get_current_admin)
) -> Any:
    periodo = await crud_academic.update_periodo(db, periodo_id=periodo_id, obj_in=periodo_in)
    if not periodo: raise HTTPException(status_code=404, detail="Periodo not found")
    return periodo

@router.get("/modulos", response_model=List[ModuloResponse])
async def read_modulos(
    periodo_id: int = None,
    db: AsyncSession = Depends(get_db),
    admin: Any = Depends(get_current_admin)
) -> Any:
    return await crud_academic.get_modulos(db, periodo_id=periodo_id)
@router.post("/modulos", response_model=ModuloResponse)
async def create_modulo(
    modulo_in: ModuloCreate,
    db: AsyncSession = Depends(get_db),
    admin: Any = Depends(get_current_admin)
) -> Any:
    return await crud_academic.create_modulo(db, obj_in=modulo_in)

@router.put("/modulos/{modulo_id}", response_model=ModuloResponse)
async def update_modulo(
    modulo_id: int,
    modulo_in: ModuloUpdate,
    db: AsyncSession = Depends(get_db),
    admin: Any = Depends(get_current_admin)
) -> Any:
    modulo = await crud_academic.update_modulo(db, modulo_id=modulo_id, obj_in=modulo_in)
    if not modulo: raise HTTPException(status_code=404, detail="Modulo not found")
    return modulo

# -------- ACADEMIC MANAGEMENT (Carreras, Materias, Grupos) --------

@router.get("/carreras", response_model=List[CarreraResponse])
async def read_carreras(
    db: AsyncSession = Depends(get_db),
    admin: Any = Depends(get_current_admin)
) -> Any:
    return await crud_academic.get_carreras(db)
@router.post("/carreras", response_model=CarreraResponse)
async def create_carrera(
    carrera_in: CarreraCreate,
    db: AsyncSession = Depends(get_db),
    admin: Any = Depends(get_current_admin)
) -> Any:
    return await crud_academic.create_carrera(db, obj_in=carrera_in)

@router.put("/carreras/{carrera_id}", response_model=CarreraResponse)
async def update_carrera(
    carrera_id: int,
    carrera_in: CarreraUpdate,
    db: AsyncSession = Depends(get_db),
    admin: Any = Depends(get_current_admin)
) -> Any:
    carrera = await crud_academic.update_carrera(db, carrera_id=carrera_id, obj_in=carrera_in)
    if not carrera: raise HTTPException(status_code=404, detail="Carrera not found")
    return carrera

@router.get("/materias", response_model=List[MateriaResponse])
async def read_materias(
    db: AsyncSession = Depends(get_db),
    admin: Any = Depends(get_current_admin)
) -> Any:
    return await crud_academic.get_materias(db)
@router.post("/materias", response_model=MateriaResponse)
async def create_materia(
    materia_in: MateriaCreate,
    db: AsyncSession = Depends(get_db),
    admin: Any = Depends(get_current_admin)
) -> Any:
    return await crud_academic.create_materia(db, obj_in=materia_in)

from app.schemas.academic import MateriaBulkCreate

@router.post("/materias/bulk", response_model=List[MateriaResponse])
async def create_materias_bulk(
    materias_in: List[MateriaBulkCreate],
    db: AsyncSession = Depends(get_db),
    admin: Any = Depends(get_current_admin)
) -> Any:
    return await crud_academic.create_materias_bulk(db, materias_in=materias_in)

@router.put("/materias/{materia_id}", response_model=MateriaResponse)
async def update_materia(
    materia_id: int,
    materia_in: MateriaUpdate,
    db: AsyncSession = Depends(get_db),
    admin: Any = Depends(get_current_admin)
) -> Any:
    materia = await crud_academic.update_materia(db, materia_id=materia_id, obj_in=materia_in)
    if not materia: raise HTTPException(status_code=404, detail="Materia not found")
    return materia

@router.get("/grupos", response_model=List[GrupoResponse])
async def read_grupos(
    db: AsyncSession = Depends(get_db),
    admin: Any = Depends(get_current_admin)
) -> Any:
    return await crud_academic.get_grupos(db)
@router.post("/grupos", response_model=GrupoResponse)
async def create_grupo(
    grupo_in: GrupoCreate,
    materia_id: int = None,
    db: AsyncSession = Depends(get_db),
    admin: Any = Depends(get_current_admin)
) -> Any:
    return await crud_academic.create_grupo(db, obj_in=grupo_in, materia_id=materia_id)

@router.put("/grupos/{grupo_id}", response_model=GrupoResponse)
async def update_grupo(
    grupo_id: int,
    grupo_in: GrupoUpdate,
    db: AsyncSession = Depends(get_db),
    admin: Any = Depends(get_current_admin)
) -> Any:
    grupo = await crud_academic.update_grupo(db, grupo_id=grupo_id, obj_in=grupo_in)
    if not grupo: raise HTTPException(status_code=404, detail="Grupo not found")
    return grupo

@router.post("/carreras/{carrera_id}/materias/{materia_id}")
async def assign_materia(
    carrera_id: int,
    materia_id: int,
    semestre: int,
    db: AsyncSession = Depends(get_db),
    admin: Any = Depends(get_current_admin)
) -> Any:
    return await crud_academic.assign_materia_to_carrera(db, carrera_id, materia_id, semestre)

@router.post("/grupos/{grupo_id}/docentes/{docente_id}")
async def assign_docente(
    grupo_id: int,
    docente_id: int,
    db: AsyncSession = Depends(get_db),
    admin: Any = Depends(get_current_admin)
) -> Any:
    return await crud_academic.assign_docente_to_grupo(db, grupo_id, docente_id)

@router.post("/grupos/{grupo_id}/estudiantes/{estudiante_id}")
async def assign_estudiante(
    grupo_id: int,
    estudiante_id: int,
    db: AsyncSession = Depends(get_db),
    admin: Any = Depends(get_current_admin)
) -> Any:
    return await crud_academic.assign_estudiante_to_grupo(db, grupo_id, estudiante_id)

@router.post("/grupos/{grupo_id}/aulas/{aula_id}")
async def assign_aula(
    grupo_id: int,
    aula_id: int,
    db: AsyncSession = Depends(get_db),
    admin: Any = Depends(get_current_admin)
) -> Any:
    return await crud_academic.assign_aula_to_grupo(db, grupo_id, aula_id)

@router.post("/grupos/{grupo_id}/continuidad/{target_modulo_id}")
async def create_continuity(
    grupo_id: int,
    target_modulo_id: int,
    db: AsyncSession = Depends(get_db),
    admin: Any = Depends(get_current_admin)
) -> Any:
    return await crud_academic.clone_group_to_module(db, grupo_id, target_modulo_id)

@router.post("/estudiantes/{estudiante_id}/traslado")
async def student_transfer(
    estudiante_id: int,
    current_grupo_id: int,
    target_grupo_id: int,
    db: AsyncSession = Depends(get_db),
    admin: Any = Depends(get_current_admin)
) -> Any:
    return await crud_academic.transfer_student_group(db, estudiante_id, current_grupo_id, target_grupo_id)

# -------- DELETE ENDPOINTS --------

@router.delete("/personas/{persona_id}")
async def delete_persona_endpoint(persona_id: int, db: AsyncSession = Depends(get_db), admin: Any = Depends(get_current_admin)):
    if not await crud_user.delete_persona(db, persona_id):
        raise HTTPException(status_code=404, detail="Persona not found")
    return {"message": "Persona deleted"}

@router.delete("/sedes/{sede_id}")
async def delete_sede_endpoint(sede_id: int, db: AsyncSession = Depends(get_db), admin: Any = Depends(get_current_admin)):
    if not await crud_infrastructure.delete_sede(db, sede_id):
        raise HTTPException(status_code=404, detail="Sede not found")
    return {"message": "Sede deleted"}

@router.delete("/aulas/{aula_id}")
async def delete_aula_endpoint(aula_id: int, db: AsyncSession = Depends(get_db), admin: Any = Depends(get_current_admin)):
    if not await crud_infrastructure.delete_aula(db, aula_id):
        raise HTTPException(status_code=404, detail="Aula not found")
    return {"message": "Aula deleted"}

@router.delete("/carreras/{id}")
async def delete_carrera_endpoint(id: int, db: AsyncSession = Depends(get_db), admin: Any = Depends(get_current_admin)):
    if not await crud_academic.delete_carrera(db, id):
        raise HTTPException(status_code=404, detail="Carrera not found")
    return {"message": "Carrera deleted"}

@router.delete("/materias/{id}")
async def delete_materia_endpoint(id: int, db: AsyncSession = Depends(get_db), admin: Any = Depends(get_current_admin)):
    if not await crud_academic.delete_materia(db, id):
        raise HTTPException(status_code=404, detail="Materia not found")
    return {"message": "Materia deleted"}

@router.delete("/grupos/{id}")
async def delete_grupo_endpoint(id: int, db: AsyncSession = Depends(get_db), admin: Any = Depends(get_current_admin)):
    if not await crud_academic.delete_grupo(db, id):
        raise HTTPException(status_code=404, detail="Grupo not found")
    return {"message": "Grupo deleted"}

@router.delete("/modulos/{id}")
async def delete_modulo_endpoint(id: int, db: AsyncSession = Depends(get_db), admin: Any = Depends(get_current_admin)):
    if not await crud_academic.delete_modulo(db, id):
        raise HTTPException(status_code=404, detail="Modulo not found")
    return {"message": "Modulo deleted"}

@router.delete("/periodos/{id}")
async def delete_periodo_endpoint(id: int, db: AsyncSession = Depends(get_db), admin: Any = Depends(get_current_admin)):
    if not await crud_academic.delete_periodo(db, id):
        raise HTTPException(status_code=404, detail="Periodo not found")
    return {"message": "Periodo deleted"}
    
# -------- SOLICITUDES DE HORAS PRÁCTICAS --------

from app.schemas.academic import SolicitudHorasResponse, SolicitudHorasUpdate

@router.get("/practicas/solicitudes", response_model=List[SolicitudHorasResponse])
async def read_all_solicitudes_practicas(
    db: AsyncSession = Depends(get_db),
    admin: Any = Depends(get_current_admin)
) -> Any:
    return await crud_academic.get_all_solicitudes(db)

@router.put("/practicas/solicitudes/{solicitud_id}", response_model=SolicitudHorasResponse)
async def update_solicitud_practicas(
    solicitud_id: int,
    obj_in: SolicitudHorasUpdate,
    db: AsyncSession = Depends(get_db),
    admin: Any = Depends(get_current_admin)
) -> Any:
    # Obtenemos la persona del admin logueado
    current_admin_user = admin # Depends(get_current_admin) returns the user object
    director_id = current_admin_user.persona.id if current_admin_user.persona else None
    
    solicitud = await crud_academic.process_solicitud_horas(db, solicitud_id, director_id, obj_in)
    if not solicitud:
        raise HTTPException(status_code=404, detail="Solicitud not found")
    return solicitud




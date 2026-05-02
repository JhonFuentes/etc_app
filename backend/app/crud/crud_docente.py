from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from app.models.academic import Grupo, DocenteGrupo, EsquemaEvaluacion, Calificacion, Asistencia, EstudianteGrupo, Materia
from app.schemas.academic import EsquemaEvaluacionCreate, CalificacionCreate, AsistenciaCreate
from typing import List, Optional
from datetime import date

async def get_grupos_by_docente(db: AsyncSession, docente_id: int) -> List[Grupo]:
    """Obtiene los grupos asignados a un docente."""
    from app.models.academic import CarreraMateria
    query = select(Grupo).join(DocenteGrupo).where(DocenteGrupo.docente_id == docente_id).options(
        selectinload(Grupo.materias).selectinload(Materia.carrera_links).selectinload(CarreraMateria.carrera),
        selectinload(Grupo.modulo),
        selectinload(Grupo.horarios),
        selectinload(Grupo.aulas),
        selectinload(Grupo.docentes),
        selectinload(Grupo.estudiantes)
    )
    result = await db.execute(query)
    return result.scalars().all()

async def get_grupo_detail_for_teacher(db: AsyncSession, grupo_id: int) -> Optional[Grupo]:
    """Obtiene el detalle completo de un grupo para el docente (estudiantes, esquemas)."""
    from app.models.academic import CarreraMateria
    query = select(Grupo).options(
        selectinload(Grupo.materias).selectinload(Materia.carrera_links).selectinload(CarreraMateria.carrera),
        selectinload(Grupo.modulo),
        selectinload(Grupo.horarios),
        selectinload(Grupo.aulas),
        selectinload(Grupo.docentes),
        selectinload(Grupo.esquemas),
        selectinload(Grupo.estudiantes)
    ).where(Grupo.id == grupo_id)
    
    result = await db.execute(query)
    grupo = result.scalar_one_or_none()
    
    if not grupo:
        return None
        
    # Necesitamos cargar los EstudianteGrupo con sus notas y asistencias
    # Como Grupo.estudiantes es un relationship secondary, no nos da el id de la inscripción
    # Vamos a cargar EstudianteGrupo directamente
    query_est = select(EstudianteGrupo).options(
        selectinload(EstudianteGrupo.estudiante),
        selectinload(EstudianteGrupo.calificaciones),
        selectinload(EstudianteGrupo.asistencias)
    ).where(EstudianteGrupo.id == grupo_id) # Error aqui, debe ser grupo_id == EstudianteGrupo.grupo_id
    
    # Corrigiendo
    query_est = select(EstudianteGrupo).options(
        selectinload(EstudianteGrupo.estudiante),
        selectinload(EstudianteGrupo.calificaciones),
        selectinload(EstudianteGrupo.asistencias)
    ).where(EstudianteGrupo.grupo_id == grupo_id)
    
    result_est = await db.execute(query_est)
    inscripciones = result_est.scalars().all()
    
    # Añadimos dinámicamente al objeto para el schema
    setattr(grupo, 'estudiantes_detalle', inscripciones)
    
    return grupo

async def get_all_students_by_teacher(db: AsyncSession, docente_id: int) -> List[dict]:
    """Obtiene una lista consolidada de todos los estudiantes de un docente."""
    # Buscamos todos los grupos del docente
    query_grupos = select(Grupo.id).join(DocenteGrupo).where(DocenteGrupo.docente_id == docente_id)
    result_grupos = await db.execute(query_grupos)
    grupo_ids = result_grupos.scalars().all()

    if not grupo_ids:
        return []

    # Buscamos todos los estudiantes en esos grupos
    query_est = select(EstudianteGrupo).options(
        selectinload(EstudianteGrupo.estudiante),
        selectinload(EstudianteGrupo.grupo)
    ).where(EstudianteGrupo.grupo_id.in_(grupo_ids))
    
    result = await db.execute(query_est)
    inscripciones = result.scalars().all()
    
    # Consolidamos por estudiante
    estudiantes_map = {}
    for ins in inscripciones:
        est = ins.estudiante
        est_id = est.id
        if est_id not in estudiantes_map:
            # Combinamos apellidos para el frontend
            apellidos = f"{est.apellido_paterno} {est.apellido_materno or ''}".strip()
            estudiantes_map[est_id] = {
                "id": est.id,
                "nombres": est.nombres,
                "apellidos": apellidos,
                "documento": est.cedula_identidad,
                "correo": est.correo,
                "telefono": est.telefono_1,
                "grupos": []
            }
        
        estudiantes_map[est_id]["grupos"].append({
            "id": ins.grupo.id,
            "nombre": ins.grupo.nombre
        })
    
    return list(estudiantes_map.values())

# -------- GESTION DE ESQUEMAS --------
async def get_esquemas(db: AsyncSession, grupo_id: int) -> List[EsquemaEvaluacion]:
    query = select(EsquemaEvaluacion).where(EsquemaEvaluacion.grupo_id == grupo_id)
    result = await db.execute(query)
    return result.scalars().all()

async def create_esquema(db: AsyncSession, obj_in: EsquemaEvaluacionCreate) -> EsquemaEvaluacion:
    db_obj = EsquemaEvaluacion(**obj_in.model_dump())
    db.add(db_obj)
    await db.commit()
    await db.refresh(db_obj)
    return db_obj

# -------- CALIFICACIONES --------
async def upsert_calificacion(db: AsyncSession, obj_in: CalificacionCreate) -> Calificacion:
    """Crea o actualiza una calificación para un estudiante en un esquema."""
    query = select(Calificacion).where(
        Calificacion.estudiante_grupo_id == obj_in.estudiante_grupo_id,
        Calificacion.esquema_id == obj_in.esquema_id
    )
    result = await db.execute(query)
    db_obj = result.scalar_one_or_none()
    
    if db_obj:
        db_obj.nota = obj_in.nota
        db_obj.observaciones = obj_in.observaciones
    else:
        db_obj = Calificacion(**obj_in.model_dump())
        db.add(db_obj)
    
    await db.commit()
    await db.refresh(db_obj)
    return db_obj

# -------- ASISTENCIAS --------
async def registrar_asistencia(db: AsyncSession, obj_in: AsistenciaCreate) -> Asistencia:
    """Registra asistencia. Si ya existe para la fecha, la actualiza."""
    query = select(Asistencia).where(
        Asistencia.estudiante_grupo_id == obj_in.estudiante_grupo_id,
        Asistencia.fecha == obj_in.fecha
    )
    result = await db.execute(query)
    db_obj = result.scalar_one_or_none()
    
    if db_obj:
        db_obj.estado = obj_in.estado
        db_obj.observaciones = obj_in.observaciones
    else:
        db_obj = Asistencia(**obj_in.model_dump())
        db.add(db_obj)
        
    await db.commit()
    await db.refresh(db_obj)
    return db_obj

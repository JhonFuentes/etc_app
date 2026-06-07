from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from app.models.academic import PeriodoLectivo, Modulo, Carrera, Materia, Grupo, Horario, CarreraMateria, grupo_materia
from app.schemas.academic import (
    PeriodoLectivoCreate, ModuloCreate, CarreraCreate, MateriaCreate, GrupoCreate,
    CarreraUpdate, MateriaUpdate, GrupoUpdate, ModuloUpdate, PeriodoLectivoUpdate
)
from typing import List, Optional

# -------- PERIODOS LECTIVOS --------
async def get_periodos(db: AsyncSession) -> List[PeriodoLectivo]:
    query = select(PeriodoLectivo).options(selectinload(PeriodoLectivo.modulos))
    result = await db.execute(query)
    return result.scalars().all()

async def get_periodo(db: AsyncSession, periodo_id: int) -> Optional[PeriodoLectivo]:
    query = select(PeriodoLectivo).options(selectinload(PeriodoLectivo.modulos)).where(PeriodoLectivo.id == periodo_id)
    result = await db.execute(query)
    return result.scalar_one_or_none()

async def create_periodo(db: AsyncSession, obj_in: PeriodoLectivoCreate) -> PeriodoLectivo:
    db_obj = PeriodoLectivo(**obj_in.model_dump())
    db.add(db_obj)
    await db.commit()
    return await get_periodo(db, db_obj.id)

async def update_periodo(db: AsyncSession, periodo_id: int, obj_in: PeriodoLectivoUpdate) -> PeriodoLectivo:
    query = select(PeriodoLectivo).where(PeriodoLectivo.id == periodo_id)
    result = await db.execute(query)
    db_obj = result.scalar_one_or_none()
    if not db_obj: return None
    
    update_data = obj_in.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_obj, key, value)
    
    await db.commit()
    await db.refresh(db_obj)
    return db_obj

# -------- MODULOS --------
async def get_modulos(db: AsyncSession, periodo_id: Optional[int] = None) -> List[Modulo]:
    query = select(Modulo)
    if periodo_id:
        query = query.where(Modulo.periodo_id == periodo_id)
    result = await db.execute(query)
    return result.scalars().all()

async def get_modulo(db: AsyncSession, modulo_id: int) -> Optional[Modulo]:
    result = await db.execute(select(Modulo).where(Modulo.id == modulo_id))
    return result.scalar_one_or_none()

async def create_modulo(db: AsyncSession, obj_in: ModuloCreate) -> Modulo:
    db_obj = Modulo(**obj_in.model_dump())
    db.add(db_obj)
    await db.commit()
    return await get_modulo(db, db_obj.id)

async def update_modulo(db: AsyncSession, modulo_id: int, obj_in: ModuloUpdate) -> Modulo:
    query = select(Modulo).where(Modulo.id == modulo_id)
    result = await db.execute(query)
    db_obj = result.scalar_one_or_none()
    if not db_obj: return None
    
    update_data = obj_in.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_obj, key, value)
    
    await db.commit()
    await db.refresh(db_obj)
    return db_obj

# -------- CARRERAS --------
async def get_carreras(db: AsyncSession) -> List[Carrera]:
    query = select(Carrera).options(
        selectinload(Carrera.materias).selectinload(Materia.carrera_links).selectinload(CarreraMateria.carrera)
    )
    result = await db.execute(query)
    return result.scalars().all()

async def get_carrera(db: AsyncSession, carrera_id: int) -> Optional[Carrera]:
    query = select(Carrera).options(
        selectinload(Carrera.materias).selectinload(Materia.carrera_links).selectinload(CarreraMateria.carrera)
    ).where(Carrera.id == carrera_id)
    result = await db.execute(query)
    return result.scalar_one_or_none()

async def create_carrera(db: AsyncSession, obj_in: CarreraCreate) -> Carrera:
    db_obj = Carrera(**obj_in.model_dump())
    db.add(db_obj)
    await db.commit()
    return await get_carrera(db, db_obj.id)

async def update_carrera(db: AsyncSession, carrera_id: int, obj_in: CarreraUpdate) -> Carrera:
    query = select(Carrera).where(Carrera.id == carrera_id)
    result = await db.execute(query)
    db_obj = result.scalar_one_or_none()
    if not db_obj: return None
    
    update_data = obj_in.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_obj, key, value)
    
    await db.commit()
    return await get_carrera(db, db_obj.id)

# -------- MATERIAS --------
async def get_materias(db: AsyncSession) -> List[Materia]:
    query = select(Materia).options(selectinload(Materia.carrera_links).selectinload(CarreraMateria.carrera))
    result = await db.execute(query)
    return result.scalars().all()

async def get_materia(db: AsyncSession, materia_id: int) -> Optional[Materia]:
    query = select(Materia).options(selectinload(Materia.carrera_links).selectinload(CarreraMateria.carrera)).where(Materia.id == materia_id)
    result = await db.execute(query)
    return result.scalar_one_or_none()

async def create_materia(db: AsyncSession, obj_in: MateriaCreate) -> Materia:
    db_obj = Materia(**obj_in.model_dump())
    db.add(db_obj)
    await db.commit()
    return await get_materia(db, db_obj.id)

from app.schemas.academic import MateriaBulkCreate

async def create_materias_bulk(db: AsyncSession, materias_in: List[MateriaBulkCreate]) -> List[Materia]:
    from app.models.academic import Carrera, CarreraMateria
    
    nuevas_materias = []
    
    # Pre-fetch carreras
    result_carreras = await db.execute(select(Carrera))
    carreras_dict = {c.nombre.lower(): c.id for c in result_carreras.scalars().all()}
    
    for m_in in materias_in:
        db_obj = Materia(codigo=m_in.codigo, nombre=m_in.nombre, creditos=m_in.creditos)
        db.add(db_obj)
        nuevas_materias.append((db_obj, m_in.carrera, m_in.semestre))
    
    await db.flush()
    
    for db_obj, carrera_nombre, semestre in nuevas_materias:
        if carrera_nombre and semestre:
            carrera_id = carreras_dict.get(str(carrera_nombre).strip().lower())
            if carrera_id:
                link = CarreraMateria(carrera_id=carrera_id, materia_id=db_obj.id, semestre_o_nivel=semestre)
                db.add(link)
                
    await db.commit()
    
    ids = [m[0].id for m in nuevas_materias]
    if not ids:
        return []
        
    query = select(Materia).options(
        selectinload(Materia.carrera_links).selectinload(CarreraMateria.carrera)
    ).where(Materia.id.in_(ids))
    
    result = await db.execute(query)
    return result.scalars().all()

async def update_materia(db: AsyncSession, materia_id: int, obj_in: MateriaUpdate) -> Materia:
    query = select(Materia).where(Materia.id == materia_id)
    result = await db.execute(query)
    db_obj = result.scalar_one_or_none()
    if not db_obj: return None
    
    update_data = obj_in.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_obj, key, value)
    
    await db.commit()
    return await get_materia(db, db_obj.id)

# -------- GRUPOS --------
async def get_grupos(db: AsyncSession) -> List[Grupo]:
    query = select(Grupo).options(
        selectinload(Grupo.materias).selectinload(Materia.carrera_links).selectinload(CarreraMateria.carrera),
        selectinload(Grupo.horarios),
        selectinload(Grupo.modulo),
        selectinload(Grupo.estudiantes),
        selectinload(Grupo.docentes),
        selectinload(Grupo.aulas)
    )
    result = await db.execute(query)
    return result.scalars().all()

from fastapi import HTTPException
from app.models.user import Persona
from app.models.academic import DocenteGrupo, EstudianteGrupo

def check_horarios_overlap(horarios1, horarios2):
    for h1 in horarios1:
        for h2 in horarios2:
            if h1.dia_semana == h2.dia_semana:
                if max(h1.hora_inicio, h2.hora_inicio) < min(h1.hora_fin, h2.hora_fin):
                    return True
    return False

async def validate_aula_assignment(db: AsyncSession, aula, grupo_cupo: int, horarios_grupo, exclude_grupo_id: Optional[int] = None):
    if aula.capacidad < grupo_cupo:
        raise HTTPException(status_code=400, detail=f"La capacidad del aula ({aula.capacidad}) es menor al cupo del grupo ({grupo_cupo}).")
    
    query = select(Grupo).options(selectinload(Grupo.horarios)).join(Grupo.aulas).where(Grupo.aulas.any(id=aula.id))
    if exclude_grupo_id:
        query = query.where(Grupo.id != exclude_grupo_id)
    result = await db.execute(query)
    grupos_aula = result.scalars().all()
    
    for g in grupos_aula:
        if check_horarios_overlap(horarios_grupo, g.horarios):
            raise HTTPException(status_code=400, detail=f"Choque de horarios con el grupo '{g.nombre}' en la misma aula.")

async def validate_docente_assignment(db: AsyncSession, docente_id: int, horarios_grupo, exclude_grupo_id: Optional[int] = None):
    query = select(Grupo).options(selectinload(Grupo.horarios)).join(DocenteGrupo).where(DocenteGrupo.docente_id == docente_id)
    if exclude_grupo_id:
        query = query.where(Grupo.id != exclude_grupo_id)
    result = await db.execute(query)
    grupos_docente = result.scalars().all()
    
    for g in grupos_docente:
        if check_horarios_overlap(horarios_grupo, g.horarios):
            raise HTTPException(status_code=400, detail=f"El docente tiene choque de horario con el grupo '{g.nombre}'.")

async def validate_estudiante_assignment(db: AsyncSession, estudiante_id: int, grupo_target: Grupo):
    # 1. Check schedule overlap
    query = select(Grupo).options(selectinload(Grupo.horarios), selectinload(Grupo.materias)).join(EstudianteGrupo).where(EstudianteGrupo.estudiante_id == estudiante_id)
    result = await db.execute(query)
    grupos_estudiante = result.scalars().all()
    
    target_materias = {m.id for m in grupo_target.materias}
    
    for g in grupos_estudiante:
        # 2. Check overlapping subjects
        current_materias = {m.id for m in g.materias}
        if target_materias & current_materias:
            raise HTTPException(status_code=400, detail=f"El estudiante ya está cursando la misma materia en el grupo '{g.nombre}'.")
            
        if check_horarios_overlap(grupo_target.horarios, g.horarios):
            raise HTTPException(status_code=400, detail=f"El estudiante tiene choque de horario con el grupo '{g.nombre}'.")

async def get_grupo(db: AsyncSession, grupo_id: int) -> Optional[Grupo]:
    query = select(Grupo).options(
        selectinload(Grupo.materias).selectinload(Materia.carrera_links).selectinload(CarreraMateria.carrera),
        selectinload(Grupo.horarios),
        selectinload(Grupo.modulo),
        selectinload(Grupo.estudiantes),
        selectinload(Grupo.docentes),
        selectinload(Grupo.aulas)
    ).where(Grupo.id == grupo_id)
    result = await db.execute(query)
    return result.scalar_one_or_none()

async def create_grupo(db: AsyncSession, obj_in: GrupoCreate, materia_id: Optional[int] = None) -> Grupo:
    data = obj_in.model_dump(exclude={"horarios", "aula_id"})
    db_obj = Grupo(**data)
    
    # Manejar Horarios
    horarios_obj = []
    if obj_in.horarios:
        for h_in in obj_in.horarios:
            h = Horario(**h_in.model_dump())
            horarios_obj.append(h)
            db_obj.horarios.append(h)
            
    # Manejar Aula
    if obj_in.aula_id:
        from app.models.infrastructure import Aula
        aula = await db.get(Aula, obj_in.aula_id)
        if aula:
            await validate_aula_assignment(db, aula, db_obj.cupo_maximo, horarios_obj)
            db_obj.aulas.append(aula)
            
    # Manejar Materia
    if materia_id:
        materia = await db.get(Materia, materia_id)
        if materia:
            db_obj.materias.append(materia)
            
    db.add(db_obj)
    await db.commit()
    return await get_grupo(db, db_obj.id)

async def update_grupo(db: AsyncSession, grupo_id: int, obj_in: GrupoUpdate) -> Grupo:
    db_obj = await get_grupo(db, grupo_id)
    if not db_obj: return None
    
    update_data = obj_in.model_dump(exclude_unset=True, exclude={"horarios", "aula_id"})
    for key, value in update_data.items():
        setattr(db_obj, key, value)
        
    # Actualizar Horarios (Reemplazar)
    horarios_obj = db_obj.horarios
    if "horarios" in obj_in.model_fields_set:
        db_obj.horarios = []
        horarios_obj = []
        if obj_in.horarios:
            for h_in in obj_in.horarios:
                h = Horario(**h_in.model_dump())
                horarios_obj.append(h)
                db_obj.horarios.append(h)
                
    # Actualizar Aula (Reemplazar)
    if "aula_id" in obj_in.model_fields_set:
        db_obj.aulas = [] # Limpiar actual
        if obj_in.aula_id:
            from app.models.infrastructure import Aula
            aula = await db.get(Aula, obj_in.aula_id)
            if aula:
                await validate_aula_assignment(db, aula, db_obj.cupo_maximo, horarios_obj, exclude_grupo_id=grupo_id)
                db_obj.aulas.append(aula)
                
    await db.commit()
    return await get_grupo(db, db_obj.id)

# -------- ASIGNACIONES --------
async def assign_materia_to_carrera(db: AsyncSession, carrera_id: int, materia_id: int, semestre: int):
    db_obj = CarreraMateria(carrera_id=carrera_id, materia_id=materia_id, semestre_o_nivel=semestre)
    db.add(db_obj)
    await db.commit()
    return True

async def assign_docente_to_grupo(db: AsyncSession, grupo_id: int, docente_id: int):
    grupo = await get_grupo(db, grupo_id)
    if not grupo:
        raise HTTPException(status_code=404, detail="Grupo no encontrado")
        
    await validate_docente_assignment(db, docente_id, grupo.horarios, exclude_grupo_id=grupo_id)
    
    db_obj = DocenteGrupo(grupo_id=grupo_id, docente_id=docente_id)
    db.add(db_obj)
    await db.commit()
    return True

async def assign_estudiante_to_grupo(db: AsyncSession, grupo_id: int, estudiante_id: int):
    grupo = await get_grupo(db, grupo_id)
    if not grupo:
        raise HTTPException(status_code=404, detail="Grupo no encontrado")
        
    # Verificar cupo
    num_estudiantes = len([e for e in grupo.estudiantes])
    if num_estudiantes >= grupo.cupo_maximo:
        raise HTTPException(status_code=400, detail="El grupo ha alcanzado su cupo máximo.")
        
    await validate_estudiante_assignment(db, estudiante_id, grupo)
    
    db_obj = EstudianteGrupo(grupo_id=grupo_id, estudiante_id=estudiante_id)
    db.add(db_obj)
    await db.commit()
    return True

async def assign_aula_to_grupo(db: AsyncSession, grupo_id: int, aula_id: int):
    grupo = await get_grupo(db, grupo_id)
    if not grupo:
        raise HTTPException(status_code=404, detail="Grupo no encontrado")
        
    from app.models.infrastructure import Aula
    aula = await db.get(Aula, aula_id)
    if not aula:
        raise HTTPException(status_code=404, detail="Aula no encontrada")
        
    await validate_aula_assignment(db, aula, grupo.cupo_maximo, grupo.horarios, exclude_grupo_id=grupo_id)
    
    from app.models.academic import grupo_aula
    from sqlalchemy import insert
    stmt = insert(grupo_aula).values(grupo_id=grupo_id, aula_id=aula_id)
    await db.execute(stmt)
    await db.commit()
    return True

# -------- FLUJO DE CONTINUIDAD Y TRASLADOS --------

async def clone_group_to_module(db: AsyncSession, grupo_id: int, target_modulo_id: int):
    """Clona un grupo a un nuevo módulo, arrastrando docentes y alumnos."""
    # 1. Obtener grupo original
    query = select(Grupo).options(
        selectinload(Grupo.docentes),
        selectinload(Grupo.estudiantes),
        selectinload(Grupo.materias)
    ).where(Grupo.id == grupo_id)
    result = await db.execute(query)
    original = result.scalar_one()

    # 2. Crear nuevo grupo
    nuevo_grupo = Grupo(
        nombre=original.nombre,
        codigo_cohorte=original.codigo_cohorte,
        modulo_id=target_modulo_id,
        cupo_maximo=original.cupo_maximo
    )
    db.add(nuevo_grupo)
    await db.flush() # Para obtener ID del nuevo grupo

    # 3. Copiar Materias
    for m in original.materias:
        nuevo_grupo.materias.append(m)

    # 4. Copiar Docentes
    for d in original.docentes:
        from app.models.academic import DocenteGrupo
        db.add(DocenteGrupo(grupo_id=nuevo_grupo.id, docente_id=d.id))

    # 5. Copiar Estudiantes (solo los activos/aprobados)
    for e in original.estudiantes:
        from app.models.academic import EstudianteGrupo
        db.add(EstudianteGrupo(grupo_id=nuevo_grupo.id, estudiante_id=e.id))

    await db.commit()
    await db.refresh(nuevo_grupo)
    return nuevo_grupo

async def transfer_student_group(db: AsyncSession, estudiante_id: int, current_grupo_id: int, target_grupo_id: int):
    """Traslada a un estudiante de un grupo a otro (ej: cambio de turno)."""
    from app.models.academic import EstudianteGrupo
    
    # 1. Marcar como 'Retirado' en el grupo actual
    query = select(EstudianteGrupo).where(
        EstudianteGrupo.estudiante_id == estudiante_id,
        EstudianteGrupo.grupo_id == current_grupo_id
    )
    result = await db.execute(query)
    inscripcion = result.scalar_one_or_none()
    if inscripcion:
        inscripcion.estado_inscripcion = 'Retirado'
    
    # 2. Inscribir en el nuevo grupo
    nueva_inscripcion = EstudianteGrupo(
        estudiante_id=estudiante_id,
        grupo_id=target_grupo_id,
        estado_inscripcion='Cursando'
    )
    db.add(nueva_inscripcion)
    await db.commit()
    return True

# -------- DELETE OPERATIONS --------

async def delete_periodo(db: AsyncSession, id: int) -> bool:
    obj = await db.get(PeriodoLectivo, id)
    if not obj: return False
    await db.delete(obj)
    await db.commit()
    return True

async def delete_modulo(db: AsyncSession, id: int) -> bool:
    obj = await db.get(Modulo, id)
    if not obj: return False
    await db.delete(obj)
    await db.commit()
    return True

async def delete_carrera(db: AsyncSession, id: int) -> bool:
    obj = await db.get(Carrera, id)
    if not obj: return False
    await db.delete(obj)
    await db.commit()
    return True

async def delete_materia(db: AsyncSession, id: int) -> bool:
    obj = await db.get(Materia, id)
    if not obj: return False
    await db.delete(obj)
    await db.commit()
    return True

async def delete_grupo(db: AsyncSession, id: int) -> bool:
    obj = await db.get(Grupo, id)
    if not obj: return False
    await db.delete(obj)
    await db.commit()
    return True

# -------- SOLICITUDES DE HORAS --------

from app.models.academic import SolicitudHoras
from app.schemas.academic import SolicitudHorasCreate, SolicitudHorasUpdate
from sqlalchemy.orm import selectinload

async def get_solicitud_con_relaciones(db: AsyncSession, solicitud_id: int) -> Optional[SolicitudHoras]:
    query = select(SolicitudHoras).options(
        selectinload(SolicitudHoras.estudiante),
        selectinload(SolicitudHoras.director)
    ).where(SolicitudHoras.id == solicitud_id)
    result = await db.execute(query)
    return result.scalar_one_or_none()

async def create_solicitud_horas(db: AsyncSession, estudiante_id: int, obj_in: SolicitudHorasCreate) -> SolicitudHoras:
    db_obj = SolicitudHoras(
        estudiante_id=estudiante_id,
        cantidad_horas=obj_in.cantidad_horas,
        descripcion=obj_in.descripcion,
        estado="Pendiente"
    )
    db.add(db_obj)
    await db.commit()
    return await get_solicitud_con_relaciones(db, db_obj.id)

async def get_solicitudes_estudiante(db: AsyncSession, estudiante_id: int) -> List[SolicitudHoras]:
    query = select(SolicitudHoras).options(
        selectinload(SolicitudHoras.estudiante),
        selectinload(SolicitudHoras.director)
    ).where(SolicitudHoras.estudiante_id == estudiante_id).order_by(SolicitudHoras.fecha_solicitud.desc())
    result = await db.execute(query)
    return result.scalars().all()

async def get_all_solicitudes(db: AsyncSession) -> List[SolicitudHoras]:
    query = select(SolicitudHoras).options(
        selectinload(SolicitudHoras.estudiante),
        selectinload(SolicitudHoras.director)
    ).order_by(SolicitudHoras.fecha_solicitud.desc())
    result = await db.execute(query)
    return result.scalars().all()

async def process_solicitud_horas(db: AsyncSession, solicitud_id: int, director_id: int, obj_in: SolicitudHorasUpdate) -> Optional[SolicitudHoras]:
    from datetime import datetime
    query = select(SolicitudHoras).where(SolicitudHoras.id == solicitud_id)
    result = await db.execute(query)
    db_obj = result.scalar_one_or_none()
    
    if not db_obj:
        return None
        
    db_obj.estado = obj_in.estado
    db_obj.observaciones_director = obj_in.observaciones_director
    db_obj.procesado_por = director_id
    from datetime import datetime as dt
    db_obj.fecha_procesado = dt.utcnow()
    
    # Si se aprueba, sumamos las horas a la persona (opcional, pero ayuda al historial)
    if obj_in.estado == "Aprobado":
        from app.models.user import Persona
        persona_query = select(Persona).where(Persona.id == db_obj.estudiante_id)
        persona_res = await db.execute(persona_query)
        db_persona = persona_res.scalar_one_or_none()
        if db_persona:
            if db_persona.horas_practicas is None:
                db_persona.horas_practicas = 0
            db_persona.horas_practicas += db_obj.cantidad_horas
            
    await db.commit()
    return await get_solicitud_con_relaciones(db, solicitud_id)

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
    # validate percentage sum
    query = select(EsquemaEvaluacion.porcentaje).where(EsquemaEvaluacion.grupo_id == obj_in.grupo_id)
    result = await db.execute(query)
    current_total = sum(result.scalars().all() or [0])
    if current_total + obj_in.porcentaje > 100:
        raise ValueError(f"El porcentaje total no puede exceder 100%. Disponible: {100 - current_total}%")

    db_obj = EsquemaEvaluacion(**obj_in.model_dump())
    db.add(db_obj)
    await db.commit()
    await db.refresh(db_obj)
    return db_obj

async def update_esquema(db: AsyncSession, esquema_id: int, obj_in: dict) -> Optional[EsquemaEvaluacion]:
    query = select(EsquemaEvaluacion).where(EsquemaEvaluacion.id == esquema_id)
    result = await db.execute(query)
    db_obj = result.scalar_one_or_none()
    if not db_obj:
        return None

    if 'porcentaje' in obj_in:
        query_sum = select(EsquemaEvaluacion.porcentaje).where(
            EsquemaEvaluacion.grupo_id == db_obj.grupo_id,
            EsquemaEvaluacion.id != esquema_id
        )
        result_sum = await db.execute(query_sum)
        current_total = sum(result_sum.scalars().all() or [0])
        if current_total + obj_in['porcentaje'] > 100:
            raise ValueError(f"El porcentaje total no puede exceder 100%. Disponible: {100 - current_total}%")

    for field, value in obj_in.items():
        setattr(db_obj, field, value)
    await db.commit()
    await db.refresh(db_obj)
    return db_obj

async def delete_esquema(db: AsyncSession, esquema_id: int) -> bool:
    query = select(EsquemaEvaluacion).where(EsquemaEvaluacion.id == esquema_id)
    result = await db.execute(query)
    db_obj = result.scalar_one_or_none()
    if not db_obj:
        return False
    await db.delete(db_obj)
    await db.commit()
    return True

# -------- CALIFICACIONES --------
async def upsert_calificacion(db: AsyncSession, obj_in: CalificacionCreate) -> Calificacion:
    """Crea o actualiza una calificación para un estudiante en un esquema."""
    if obj_in.nota > 100:
        raise ValueError("La nota no puede ser mayor a 100")
    if obj_in.nota < 0:
        raise ValueError("La nota no puede ser menor a 0")
        
    query = select(Calificacion).where(
        Calificacion.estudiante_grupo_id == obj_in.estudiante_grupo_id,
        Calificacion.esquema_id == obj_in.esquema_id
    )
    result = await db.execute(query)
    db_objs = result.scalars().all()
    
    if db_objs:
        db_obj = db_objs[0]
        db_obj.nota = obj_in.nota
        db_obj.observaciones = obj_in.observaciones
        # Eliminar posibles duplicados creados por concurrencia
        for extra_obj in db_objs[1:]:
            await db.delete(extra_obj)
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
    db_objs = result.scalars().all()
    
    if db_objs:
        db_obj = db_objs[0]
        db_obj.estado = obj_in.estado
        db_obj.observaciones = obj_in.observaciones
        for extra_obj in db_objs[1:]:
            await db.delete(extra_obj)
    else:
        db_obj = Asistencia(**obj_in.model_dump())
        db.add(db_obj)
        
    await db.commit()
    await db.refresh(db_obj)
    return db_obj

# -------- AVANCE ACADEMICO --------
async def avanzar_grupo(db: AsyncSession, grupo_id: int, comentario: str, docente_id: int) -> Grupo:
    """Avanza al grupo al siguiente nivel de la carrera."""
    from app.models.academic import CarreraMateria, grupo_materia, Materia
    # 1. Traer el grupo actual
    query = select(Grupo).options(
        selectinload(Grupo.materias).selectinload(Materia.carrera_links),
        selectinload(Grupo.estudiantes_rel).selectinload(EstudianteGrupo.calificaciones)
    ).where(Grupo.id == grupo_id)
    result = await db.execute(query)
    grupo = result.scalar_one_or_none()
    
    if not grupo:
        raise ValueError("Grupo no encontrado")
        
    if not grupo.materias:
        raise ValueError("El grupo no tiene una materia asignada para avanzar")
        
    materia_actual = grupo.materias[0]
    
    if not materia_actual.carrera_links:
        raise ValueError("La materia no está enlazada a una carrera para calcular el avance")
        
    carrera_link_actual = materia_actual.carrera_links[0]
    carrera_id = carrera_link_actual.carrera_id
    nivel_actual = carrera_link_actual.semestre_o_nivel
    
    # 2. Buscar la siguiente materia
    query_next_mat = select(CarreraMateria).where(
        CarreraMateria.carrera_id == carrera_id,
        CarreraMateria.semestre_o_nivel == nivel_actual + 1
    )
    res_next_mat = await db.execute(query_next_mat)
    next_carrera_materia = res_next_mat.scalar_one_or_none()
    
    if not next_carrera_materia:
        # No hay siguiente nivel, solo finalizar
        grupo.estado = "Finalizado"
        grupo.comentario_avance = comentario
        await db.commit()
        return grupo
        
    siguiente_materia_id = next_carrera_materia.materia_id
    
    # 3. Crear nuevo Grupo
    nuevo_grupo = Grupo(
        nombre=grupo.nombre,
        codigo_cohorte=grupo.codigo_cohorte,
        modulo_id=grupo.modulo_id, # Se mantiene el modulo por ahora
        cupo_maximo=grupo.cupo_maximo,
        estado="Activo"
    )
    db.add(nuevo_grupo)
    await db.flush() # Para obtener ID
    
    # Enlazar nueva materia
    await db.execute(grupo_materia.insert().values(grupo_id=nuevo_grupo.id, materia_id=siguiente_materia_id))
    
    # Enlazar al mismo docente
    docente_rel = DocenteGrupo(docente_id=docente_id, grupo_id=nuevo_grupo.id, estado="Activo")
    db.add(docente_rel)
    
    # 4. Migrar estudiantes aprobados
    query_esquemas = select(EsquemaEvaluacion).where(EsquemaEvaluacion.grupo_id == grupo_id)
    res_esquemas = await db.execute(query_esquemas)
    esquemas = res_esquemas.scalars().all()
    
    for insc in grupo.estudiantes_rel:
        total = 0
        for esq in esquemas:
            for calif in insc.calificaciones:
                if calif.esquema_id == esq.id:
                    total += float(calif.nota) * float(esq.porcentaje) / 100.0
                    break
        
        # Aprobación: 60 o más
        if total >= 60:
            nueva_insc = EstudianteGrupo(
                estudiante_id=insc.estudiante_id,
                grupo_id=nuevo_grupo.id,
                estado_inscripcion="Cursando"
            )
            db.add(nueva_insc)
            
    # 5. Finalizar grupo viejo
    grupo.estado = "Finalizado"
    grupo.comentario_avance = comentario
    
    await db.commit()
    await db.refresh(nuevo_grupo)
    return nuevo_grupo

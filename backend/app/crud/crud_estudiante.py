from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from app.models.academic import EstudianteGrupo, Grupo, EstudianteCarrera, Carrera, CarreraMateria, Materia

async def get_mis_carreras(db: AsyncSession, estudiante_id: int) -> List[Carrera]:
    """Obtiene la lista de carreras activas del estudiante."""
    stmt = (
        select(Carrera)
        .join(EstudianteCarrera, EstudianteCarrera.carrera_id == Carrera.id)
        .where(EstudianteCarrera.estudiante_id == estudiante_id)
        .where(EstudianteCarrera.estado == 'Activo')
    )
    result = await db.execute(stmt)
    return result.scalars().all()

async def get_mi_historial(db: AsyncSession, estudiante_id: int, carrera_id: Optional[int] = None) -> List[EstudianteGrupo]:
    """Obtiene el historial académico, filtrando opcionalmente por carrera."""
    stmt = (
        select(EstudianteGrupo)
        .options(
            selectinload(EstudianteGrupo.grupo).selectinload(Grupo.materias),
            selectinload(EstudianteGrupo.grupo).selectinload(Grupo.modulo),
            selectinload(EstudianteGrupo.grupo).selectinload(Grupo.docentes),
            selectinload(EstudianteGrupo.grupo).selectinload(Grupo.esquemas),
            selectinload(EstudianteGrupo.grupo).selectinload(Grupo.horarios),
            selectinload(EstudianteGrupo.grupo).selectinload(Grupo.aulas),
            selectinload(EstudianteGrupo.calificaciones),
            selectinload(EstudianteGrupo.asistencias)
        )
        .where(EstudianteGrupo.estudiante_id == estudiante_id)
    )
    
    if carrera_id is not None:
        stmt = (
            stmt
            .join(Grupo, EstudianteGrupo.grupo_id == Grupo.id)
            .join(Grupo.materias)
            .join(CarreraMateria, CarreraMateria.materia_id == Materia.id)
            .where(CarreraMateria.carrera_id == carrera_id)
            .distinct()
        )
        
    stmt = stmt.order_by(EstudianteGrupo.id.desc())
    result = await db.execute(stmt)
    return result.scalars().all()

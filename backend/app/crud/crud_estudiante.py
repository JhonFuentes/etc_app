from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from app.models.academic import EstudianteGrupo, Grupo

async def get_mi_historial(db: AsyncSession, estudiante_id: int) -> List[EstudianteGrupo]:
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
        .order_by(EstudianteGrupo.id.desc())
    )
    result = await db.execute(stmt)
    return result.scalars().all()

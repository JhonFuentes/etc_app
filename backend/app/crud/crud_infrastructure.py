from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from app.models.infrastructure import Sede, Aula
from app.schemas.infrastructure import SedeCreate, AulaCreate, SedeUpdate, AulaUpdate
from typing import List, Optional

# -------- SEDES --------
async def get_sedes(db: AsyncSession) -> List[Sede]:
    query = select(Sede).options(selectinload(Sede.aulas))
    result = await db.execute(query)
    return result.scalars().all()

async def get_sede(db: AsyncSession, sede_id: int) -> Optional[Sede]:
    query = select(Sede).options(selectinload(Sede.aulas)).where(Sede.id == sede_id)
    result = await db.execute(query)
    return result.scalar_one_or_none()

async def create_sede(db: AsyncSession, obj_in: SedeCreate) -> Sede:
    db_obj = Sede(**obj_in.model_dump())
    db.add(db_obj)
    await db.commit()
    return await get_sede(db, db_obj.id)

async def update_sede(db: AsyncSession, sede_id: int, obj_in: SedeUpdate) -> Sede:
    query = select(Sede).where(Sede.id == sede_id)
    result = await db.execute(query)
    db_obj = result.scalar_one_or_none()
    if not db_obj: return None
    
    update_data = obj_in.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_obj, key, value)
    
    await db.commit()
    return await get_sede(db, db_obj.id)

# -------- AULAS --------
async def get_aula(db: AsyncSession, aula_id: int) -> Optional[Aula]:
    query = select(Aula).options(selectinload(Aula.sedes)).where(Aula.id == aula_id)
    result = await db.execute(query)
    return result.scalar_one_or_none()

async def get_aulas(db: AsyncSession) -> List[Aula]:
    result = await db.execute(select(Aula))
    return result.scalars().all()

async def create_aula(db: AsyncSession, obj_in: AulaCreate, sede_id: Optional[int] = None) -> Aula:
    db_obj = Aula(**obj_in.model_dump())
    if sede_id:
        sede = await get_sede(db, sede_id)
        if sede:
            db_obj.sedes.append(sede)
    db.add(db_obj)
    await db.commit()
    return await get_aula(db, db_obj.id)

async def update_aula(db: AsyncSession, aula_id: int, obj_in: AulaUpdate) -> Aula:
    query = select(Aula).where(Aula.id == aula_id)
    result = await db.execute(query)
    db_obj = result.scalar_one_or_none()
    if not db_obj: return None
    
    update_data = obj_in.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_obj, key, value)
    
    await db.commit()
    return await get_aula(db, db_obj.id)

async def delete_sede(db: AsyncSession, sede_id: int) -> bool:
    query = select(Sede).where(Sede.id == sede_id)
    result = await db.execute(query)
    db_obj = result.scalar_one_or_none()
    if not db_obj: return False
    await db.delete(db_obj)
    await db.commit()
    return True

async def delete_aula(db: AsyncSession, aula_id: int) -> bool:
    query = select(Aula).where(Aula.id == aula_id)
    result = await db.execute(query)
    db_obj = result.scalar_one_or_none()
    if not db_obj: return False
    await db.delete(db_obj)
    await db.commit()
    return True

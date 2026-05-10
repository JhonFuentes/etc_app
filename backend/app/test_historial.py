import asyncio
from app.db.session import AsyncSessionLocal
from app.crud.crud_estudiante import get_mi_historial
from app.schemas.academic import MiHistorialResponse
from pydantic import ValidationError

async def test():
    async with AsyncSessionLocal() as db:
        try:
            # You can change the ID to an existing student persona ID, let's say 2, 3 or whatever.
            # We'll just fetch the first student_grupo
            from sqlalchemy import select
            from app.models.academic import EstudianteGrupo
            result = await db.execute(select(EstudianteGrupo).limit(1))
            eg = result.scalars().first()
            if not eg:
                print("No estudiante_grupo found")
                return
            
            historial = await get_mi_historial(db, eg.estudiante_id)
            print("Fetched DB records:", len(historial))
            
            for h in historial:
                try:
                    MiHistorialResponse.model_validate(h)
                except ValidationError as ve:
                    print("Validation Error on history element:")
                    print(ve.json())
        except Exception as e:
            import traceback
            traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(test())

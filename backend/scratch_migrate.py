import asyncio
from sqlalchemy import text
from app.db.session import SessionLocal
from app.core.security import get_password_hash

async def migrate_users():
    async with SessionLocal() as db:
        # 1. Drop trigger if exists
        try:
            await db.execute(text("DROP TRIGGER IF EXISTS trg_crear_usuario ON personas;"))
            await db.execute(text("DROP FUNCTION IF EXISTS func_crear_usuario_por_defecto();"))
            print("Trigger borrado con éxito.")
        except Exception as e:
            print(f"Error borrando trigger: {e}")
            await db.rollback()

        # 2. Update existing TEMP_HASH passwords to use bcrypt of their CI
        try:
            result = await db.execute(text("SELECT id, username, password_hash FROM usuarios;"))
            usuarios = result.fetchall()
            
            for user in usuarios:
                if user.password_hash.startswith("TEMP_HASH_"):
                    ci_password = user.password_hash.replace("TEMP_HASH_", "")
                    new_hash = get_password_hash(ci_password)
                    await db.execute(
                        text("UPDATE usuarios SET password_hash = :hash WHERE id = :id"),
                        {"hash": new_hash, "id": user.id}
                    )
                    print(f"Usuario {user.username} de migracion (pass = {ci_password}) encriptado correctamente.")
            await db.commit()
            print("Contraseñas actualizadas con éxito.")
        except Exception as e:
            print(f"Error actualizando contraseñas: {e}")
            await db.rollback()

if __name__ == "__main__":
    asyncio.run(migrate_users())

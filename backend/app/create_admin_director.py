import asyncio
import sys
import os

# Añadir el directorio raíz al path para que reconozca el módulo 'app'
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy import text
from app.db.session import AsyncSessionLocal
from app.core.security import get_password_hash

async def setup_admin_director():
    async with AsyncSessionLocal() as db:
        try:
            # 1. Asegurar que los roles existan
            roles = ['Administrador', 'Director']
            for rol in roles:
                # Comprobar si existe el rol
                result = await db.execute(
                    text("SELECT id FROM roles WHERE nombre = :nombre"),
                    {"nombre": rol}
                )
                if not result.fetchone():
                    await db.execute(
                        text("INSERT INTO roles (nombre) VALUES (:nombre)"),
                        {"nombre": rol}
                    )
                    print(f"Rol '{rol}' creado.")
                else:
                    print(f"Rol '{rol}' ya existe.")

            # 2. Crear las Personas si no existen
            admin_ci = "admin123"
            director_ci = "director123"
            
            personas_data = [
                {"id": 100, "nombres": "Admin", "apellido_paterno": "Sistema", "apellido_materno": "", "ci": admin_ci, "correo": "admin@escuela.com", "telefono_1": "555-0100", "rol": "Administrador"},
                {"id": 101, "nombres": "Director", "apellido_paterno": "Principal", "apellido_materno": "", "ci": director_ci, "correo": "director@escuela.com", "telefono_1": "555-0101", "rol": "Director"}
            ]
            
            for p in personas_data:
                # Verificamos si la persona ya existe por cedula
                res_persona = await db.execute(
                    text("SELECT id FROM personas WHERE cedula_identidad = :ci"),
                    {"ci": p["ci"]}
                )
                persona_row = res_persona.fetchone()
                
                if not persona_row:
                    await db.execute(
                        text("""
                        INSERT INTO personas (id, nombres, apellido_paterno, apellido_materno, cedula_identidad, correo, telefono_1)
                        VALUES (:id, :nombres, :apellido_paterno, :apellido_materno, :ci, :correo, :telefono_1)
                        """),
                        p
                    )
                    persona_id = p["id"]
                    print(f"Persona {p['nombres']} creada con ID {persona_id}.")
                else:
                    persona_id = persona_row.id
                    print(f"Persona {p['nombres']} ya existe con ID {persona_id}.")
                
                # 3. Asegurar que tengan usuario
                res_usuario = await db.execute(
                    text("SELECT usuario_id FROM usuario_persona WHERE persona_id = :persona_id"),
                    {"persona_id": persona_id}
                )
                usuario_row = res_usuario.fetchone()
                
                if not usuario_row:
                    # Crear usuario. La contraseña por defecto será su CI (hasheada)
                    hash_pwd = get_password_hash(p["ci"])
                    res_usuario_new = await db.execute(
                        text("""
                        INSERT INTO usuarios (username, password_hash, debe_cambiar_password, estado)
                        VALUES (:username, :hash, true, 'Activo')
                        RETURNING id
                        """),
                        {"username": p["ci"], "hash": hash_pwd}
                    )
                    usuario_id = res_usuario_new.fetchone().id
                    
                    # Crear la relación en la tabla intermedia
                    await db.execute(
                        text("""
                        INSERT INTO usuario_persona (usuario_id, persona_id)
                        VALUES (:usuario_id, :persona_id)
                        """),
                        {"usuario_id": usuario_id, "persona_id": persona_id}
                    )
                    print(f"Usuario para {p['nombres']} creado. (Username: {p['ci']}, Password: {p['ci']})")
                else:
                    usuario_id = usuario_row.usuario_id
                    print(f"Usuario para {p['nombres']} ya existe.")
                
                # 4. Asignar rol
                # Obtener ID del rol
                res_rol = await db.execute(
                    text("SELECT id FROM roles WHERE nombre = :rol_nombre"),
                    {"rol_nombre": p["rol"]}
                )
                rol_id = res_rol.fetchone().id
                
                # Verificar asignacion
                res_asign = await db.execute(
                    text("SELECT 1 FROM usuario_rol WHERE usuario_id = :usuario_id AND rol_id = :rol_id"),
                    {"usuario_id": usuario_id, "rol_id": rol_id}
                )
                if not res_asign.fetchone():
                    await db.execute(
                        text("INSERT INTO usuario_rol (usuario_id, rol_id) VALUES (:usuario_id, :rol_id)"),
                        {"usuario_id": usuario_id, "rol_id": rol_id}
                    )
                    print(f"Rol {p['rol']} asignado a {p['nombres']}.")
                else:
                    print(f"{p['nombres']} ya tiene el rol {p['rol']}.")
            
            # Sincronizar secuencias para evitar conflictos con IDs insertados manualmente
            await db.execute(text("SELECT setval('personas_id_seq', COALESCE((SELECT MAX(id)+1 FROM personas), 1), false);"))
            await db.execute(text("SELECT setval('usuarios_id_seq', COALESCE((SELECT MAX(id)+1 FROM usuarios), 1), false);"))
            
            await db.commit()
            print("\n==== PROCESO COMPLETADO CON EXITO ====")
            print("Credenciales:")
            print("Administrador -> Username: admin123 | Password: admin123")
            print("Director      -> Username: director123 | Password: director123")
            
        except Exception as e:
            print(f"Error durante el proceso: {e}")
            await db.rollback()

if __name__ == "__main__":
    asyncio.run(setup_admin_director())

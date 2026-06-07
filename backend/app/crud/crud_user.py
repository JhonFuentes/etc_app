from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload

from app.models.user import Usuario, Persona, UsuarioPersona, Rol, UsuarioRol
from app.schemas.user import UsuarioCreate, PersonaCreate, UsuarioUpdate, UsuarioCreateFromPersona, PersonaUpdate
from app.core.security import get_password_hash

async def create_personas_bulk(db: AsyncSession, personas_in: List[PersonaCreate]) -> dict:
    creados = 0
    omitidos = 0
    errores = []

    # Buscamos el rol estudiante por defecto una sola vez
    query_rol = select(Rol).where(Rol.nombre == "Estudiante")
    result_rol = await db.execute(query_rol)
    estudiante_rol = result_rol.scalar_one_or_none()

    for obj_in_persona in personas_in:
        # Verificar Cédula
        query_ci = select(Persona).where(Persona.cedula_identidad == obj_in_persona.cedula_identidad)
        res_ci = await db.execute(query_ci)
        if res_ci.scalar_one_or_none():
            omitidos += 1
            errores.append(f"Cédula {obj_in_persona.cedula_identidad} ya existe.")
            continue

        # Verificar Correo
        query_email = select(Persona).where(Persona.correo == obj_in_persona.correo)
        res_email = await db.execute(query_email)
        if res_email.scalar_one_or_none():
            omitidos += 1
            errores.append(f"Correo {obj_in_persona.correo} ya existe.")
            continue

        # 2. Crear Persona
        db_persona = Persona(
            nombres=obj_in_persona.nombres,
            apellido_paterno=obj_in_persona.apellido_paterno,
            apellido_materno=obj_in_persona.apellido_materno,
            cedula_identidad=obj_in_persona.cedula_identidad,
            correo=obj_in_persona.correo,
            fecha_nacimiento=obj_in_persona.fecha_nacimiento,
            horas_practicas=obj_in_persona.horas_practicas,
            telefono_1=obj_in_persona.telefono_1,
            telefono_2=obj_in_persona.telefono_2
        )
        db.add(db_persona)
        await db.flush() # Guardamos temporalmente para generar su ID

        # 3. Autogenerar el username y verificar disponibilidad
        if getattr(obj_in_persona, 'username', None):
            username_generado = str(obj_in_persona.username).strip()
        else:
            first_name_char = db_persona.nombres[0].lower() if db_persona.nombres else ''
            first_last_char = db_persona.apellido_paterno[0].lower() if db_persona.apellido_paterno else ''
            username_generado = f"{first_name_char}{first_last_char}{db_persona.cedula_identidad}".replace(" ", "")
        
        query_user = select(Usuario).where(Usuario.username == username_generado)
        res_user = await db.execute(query_user)
        if res_user.scalar_one_or_none():
            username_generado += "x"

        # Contraseña por defecto o proporcionada
        raw_password = getattr(obj_in_persona, 'password', None)
        if raw_password:
            password_hash = get_password_hash(str(raw_password))
        else:
            password_hash = get_password_hash(str(db_persona.cedula_identidad))

        db_user = Usuario(
            username=username_generado,
            password_hash=password_hash,
            debe_cambiar_password=True,
            estado="Activo"
        )
        db.add(db_user)
        await db.flush()

        # Vincular Persona y Usuario
        db_usuario_persona = UsuarioPersona(
            usuario_id=db_user.id,
            persona_id=db_persona.id
        )
        db.add(db_usuario_persona)

        # Asignar Roles
        roles = getattr(obj_in_persona, 'roles', None)
        rol_excel = getattr(obj_in_persona, 'rol', None)
        
        if rol_excel:
            query_rol_excel = select(Rol).where(Rol.nombre.ilike(str(rol_excel).strip()))
            result_rol_excel = await db.execute(query_rol_excel)
            encontrado = result_rol_excel.scalar_one_or_none()
            if encontrado:
                db.add(UsuarioRol(usuario_id=db_user.id, rol_id=encontrado.id))
            else:
                if estudiante_rol:
                    db.add(UsuarioRol(usuario_id=db_user.id, rol_id=estudiante_rol.id))
        elif roles:
            for rol_id in roles:
                db_usuario_rol = UsuarioRol(
                    usuario_id=db_user.id,
                    rol_id=rol_id
                )
                db.add(db_usuario_rol)
        else:
            if estudiante_rol:
                db_usuario_rol = UsuarioRol(
                    usuario_id=db_user.id,
                    rol_id=estudiante_rol.id
                )
                db.add(db_usuario_rol)
        creados += 1

    await db.commit()
    return {"creados": creados, "omitidos": omitidos, "detalles": errores}

async def get_user_by_username(db: AsyncSession, username: str) -> Usuario:
    # Usamos selectinload para traer proactivamente las relaciones de roles y la persona vinculada en un solo query (evita N+1 problem)
    query = select(Usuario).options(
        selectinload(Usuario.roles),
        selectinload(Usuario.usuario_persona).selectinload(UsuarioPersona.persona)
    ).where(Usuario.username == username)
    
    result = await db.execute(query)
    return result.scalar_one_or_none()

from sqlalchemy import func

async def get_users_count(db: AsyncSession) -> int:
    result = await db.execute(select(func.count(Usuario.id)))
    return result.scalar() or 0

async def get_users(db: AsyncSession, skip: int = 0, limit: int = 100) -> List[Usuario]:
    query = select(Usuario).options(
        selectinload(Usuario.roles),
        selectinload(Usuario.usuario_persona).selectinload(UsuarioPersona.persona)
    ).offset(skip).limit(limit)
    result = await db.execute(query)
    return result.scalars().all()

async def get_roles(db: AsyncSession) -> List[Rol]:
    result = await db.execute(select(Rol))
    return result.scalars().all()

async def get_personas(db: AsyncSession) -> List[Persona]:
    query = select(Persona).options(
        selectinload(Persona.usuario_persona).selectinload(UsuarioPersona.usuario)
    )
    result = await db.execute(query)
    return result.scalars().all()

async def create_user_with_persona(db: AsyncSession, obj_in_user: UsuarioCreate, obj_in_persona: PersonaCreate) -> Usuario:
    # 1. Crear Persona
    db_persona = Persona(
        nombres=obj_in_persona.nombres,
        apellido_paterno=obj_in_persona.apellido_paterno,
        apellido_materno=obj_in_persona.apellido_materno,
        cedula_identidad=obj_in_persona.cedula_identidad,
        correo=obj_in_persona.correo,
        fecha_nacimiento=obj_in_persona.fecha_nacimiento,
        horas_practicas=obj_in_persona.horas_practicas,
        telefono_1=obj_in_persona.telefono_1,
        telefono_2=obj_in_persona.telefono_2
    )
    db.add(db_persona)
    await db.flush() # Guardamos temporalmente en la transacción para generar su ID

    # 2. Crear Usuario
    db_user = Usuario(
        username=obj_in_user.username,
        password_hash=get_password_hash(obj_in_user.password)
    )
    db.add(db_user)
    await db.flush()

    # 3. Vincular Persona y Usuario
    db_usuario_persona = UsuarioPersona(
        usuario_id=db_user.id,
        persona_id=db_persona.id
    )
    db.add(db_usuario_persona)
    
    # Comiteamos toda la transacción (Si algo falla, no se crea ni usuario ni persona, garantizando integridad)
    await db.commit()
    await db.refresh(db_user)
    
    # Para poder devolver el objeto serializado con todas sus relaciones cargadas, lo volvemos a consultar:
    return await get_user_by_username(db, username=db_user.username)

async def create_persona_with_auto_user(db: AsyncSession, obj_in_persona: PersonaCreate) -> Usuario:
    """
    Simula el funcionamiento del antiguo trigger en la base de datos:
    Crea una persona e inmediatamente auto-genera su usuario asociado usando
    las primera letra de su nombre, primera del apellido paterno y su cédula.
    La contraseña por defecto es su CI (encriptada con bcrypt).
    Asigna el rol 'Estudiante' por defecto.
    """
    
    # 1. Validaciones previas de unicidad para dar mejores mensajes de error
    # Verificar Cédula
    query_ci = select(Persona).where(Persona.cedula_identidad == obj_in_persona.cedula_identidad)
    res_ci = await db.execute(query_ci)
    if res_ci.scalar_one_or_none():
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="La Cédula de Identidad ya está registrada.")

    # Verificar Correo
    query_email = select(Persona).where(Persona.correo == obj_in_persona.correo)
    res_email = await db.execute(query_email)
    if res_email.scalar_one_or_none():
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="El correo electrónico ya está registrado.")

    # 2. Crear Persona
    db_persona = Persona(
        nombres=obj_in_persona.nombres,
        apellido_paterno=obj_in_persona.apellido_paterno,
        apellido_materno=obj_in_persona.apellido_materno,
        cedula_identidad=obj_in_persona.cedula_identidad,
        correo=obj_in_persona.correo,
        fecha_nacimiento=obj_in_persona.fecha_nacimiento,
        horas_practicas=obj_in_persona.horas_practicas,
        telefono_1=obj_in_persona.telefono_1,
        telefono_2=obj_in_persona.telefono_2
    )
    db.add(db_persona)
    await db.flush() # Guardamos temporalmente para generar su ID

    # 3. Si no se solicita crear usuario, retornamos solo la persona
    if getattr(obj_in_persona, 'create_user', False) is False:
        await db.commit()
        await db.refresh(db_persona)
        return db_persona

    # 4. Autogenerar el username y verificar disponibilidad
    first_name_char = db_persona.nombres[0].lower() if db_persona.nombres else ''
    first_last_char = db_persona.apellido_paterno[0].lower() if db_persona.apellido_paterno else ''
    username_generado = f"{first_name_char}{first_last_char}{db_persona.cedula_identidad}".replace(" ", "")
    
    query_user = select(Usuario).where(Usuario.username == username_generado)
    res_user = await db.execute(query_user)
    if res_user.scalar_one_or_none():
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail=f"El nombre de usuario autogenerado '{username_generado}' ya existe.")
    
    # Contraseña por defecto (su propia cédula) debidamente hasheada
    password_hash = get_password_hash(db_persona.cedula_identidad)

    # 4. Crear el Usuario
    db_user = Usuario(
        username=username_generado,
        password_hash=password_hash,
        debe_cambiar_password=True,
        estado="Activo"
    )
    db.add(db_user)
    await db.flush()

    # 5. Vincular Persona y Usuario
    db_usuario_persona = UsuarioPersona(
        usuario_id=db_user.id,
        persona_id=db_persona.id
    )
    db.add(db_usuario_persona)

    # 6. Asignar Roles
    roles = getattr(obj_in_persona, 'roles', None)
    if roles:
        for rol_id in roles:
            db_usuario_rol = UsuarioRol(
                usuario_id=db_user.id,
                rol_id=rol_id
            )
            db.add(db_usuario_rol)
    else:
        # Asignar el Rol 'Estudiante' por defecto si no se especifican roles
        query_rol = select(Rol).where(Rol.nombre == "Estudiante")
        result_rol = await db.execute(query_rol)
        estudiante_rol = result_rol.scalar_one_or_none()
        
        if estudiante_rol:
            db_usuario_rol = UsuarioRol(
                usuario_id=db_user.id,
                rol_id=estudiante_rol.id
            )
            db.add(db_usuario_rol)

    # Commit y Refresh
    await db.commit()
    return await get_user_by_username(db, username=db_user.username)

async def create_user_from_existing_persona(db: AsyncSession, obj_in: UsuarioCreateFromPersona) -> Usuario:
    query = select(Persona).where(Persona.id == obj_in.persona_id)
    result = await db.execute(query)
    db_persona = result.scalar_one_or_none()
    
    if not db_persona:
        return None

    # Verificar si ya tiene usuario
    query_exist = select(UsuarioPersona).where(UsuarioPersona.persona_id == obj_in.persona_id)
    exist_result = await db.execute(query_exist)
    if exist_result.scalar_one_or_none():
        return None # Ya tiene usuario

    first_name_char = db_persona.nombres[0].lower() if db_persona.nombres else ''
    first_last_char = db_persona.apellido_paterno[0].lower() if db_persona.apellido_paterno else ''
    username_generado = f"{first_name_char}{first_last_char}{db_persona.cedula_identidad}"
    password_hash = get_password_hash(db_persona.cedula_identidad)

    db_user = Usuario(
        username=username_generado,
        password_hash=password_hash,
        debe_cambiar_password=True,
        estado="Activo"
    )
    db.add(db_user)
    await db.flush()

    db_usuario_persona = UsuarioPersona(
        usuario_id=db_user.id,
        persona_id=db_persona.id
    )
    db.add(db_usuario_persona)

    if obj_in.roles:
        for rol_id in obj_in.roles:
            db_usuario_rol = UsuarioRol(usuario_id=db_user.id, rol_id=rol_id)
            db.add(db_usuario_rol)
    else:
        query_rol = select(Rol).where(Rol.nombre == "Estudiante")
        result_rol = await db.execute(query_rol)
        estudiante_rol = result_rol.scalar_one_or_none()
        if estudiante_rol:
            db_usuario_rol = UsuarioRol(usuario_id=db_user.id, rol_id=estudiante_rol.id)
            db.add(db_usuario_rol)

    await db.commit()
    return await get_user_by_username(db, username=db_user.username)

async def update_user(db: AsyncSession, user_id: int, obj_in: UsuarioUpdate) -> Usuario:
    query = select(Usuario).options(
        selectinload(Usuario.roles),
        selectinload(Usuario.usuario_persona).selectinload(UsuarioPersona.persona)
    ).where(Usuario.id == user_id)
    
    result = await db.execute(query)
    db_user = result.scalar_one_or_none()
    
    if not db_user:
        return None
        
    if obj_in.username is not None:
        db_user.username = obj_in.username
    if obj_in.password is not None:
        db_user.password_hash = get_password_hash(obj_in.password)
    if obj_in.estado is not None:
        db_user.estado = obj_in.estado
        
    if obj_in.roles is not None:
        # Update roles via ORM to keep the session in sync
        result_roles = await db.execute(select(Rol).where(Rol.id.in_(obj_in.roles)))
        db_user.roles = result_roles.scalars().all()
            
    if obj_in.persona is not None and db_user.usuario_persona:
        db_persona = db_user.usuario_persona.persona
        if obj_in.persona.nombres is not None:
            db_persona.nombres = obj_in.persona.nombres
        if obj_in.persona.apellido_paterno is not None:
            db_persona.apellido_paterno = obj_in.persona.apellido_paterno
        if obj_in.persona.apellido_materno is not None:
            db_persona.apellido_materno = obj_in.persona.apellido_materno
        if obj_in.persona.cedula_identidad is not None:
            db_persona.cedula_identidad = obj_in.persona.cedula_identidad
        if obj_in.persona.correo is not None:
            db_persona.correo = obj_in.persona.correo
        if obj_in.persona.telefono_1 is not None:
            db_persona.telefono_1 = obj_in.persona.telefono_1
        if obj_in.persona.telefono_2 is not None:
            db_persona.telefono_2 = obj_in.persona.telefono_2

    await db.commit()
    return await get_user_by_username(db, username=db_user.username)

async def get_persona(db: AsyncSession, persona_id: int) -> Optional[Persona]:
    query = select(Persona).options(
        selectinload(Persona.usuario_persona).selectinload(UsuarioPersona.usuario)
    ).where(Persona.id == persona_id)
    result = await db.execute(query)
    return result.scalar_one_or_none()

async def update_persona(db: AsyncSession, persona_id: int, obj_in: PersonaUpdate) -> Persona:
    # Traemos la persona con su relación de usuario_persona y usuario para poder desactivar ambos
    db_persona = await get_persona(db, persona_id)
    
    if not db_persona:
        return None
        
    if obj_in.nombres is not None:
        db_persona.nombres = obj_in.nombres
    if obj_in.apellido_paterno is not None:
        db_persona.apellido_paterno = obj_in.apellido_paterno
    if obj_in.apellido_materno is not None:
        db_persona.apellido_materno = obj_in.apellido_materno
    if obj_in.cedula_identidad is not None:
        db_persona.cedula_identidad = obj_in.cedula_identidad
    if obj_in.correo is not None:
        db_persona.correo = obj_in.correo
    if obj_in.fecha_nacimiento is not None:
        db_persona.fecha_nacimiento = obj_in.fecha_nacimiento
    if obj_in.horas_practicas is not None:
        db_persona.horas_practicas = obj_in.horas_practicas
    if obj_in.telefono_1 is not None:
        db_persona.telefono_1 = obj_in.telefono_1
    if obj_in.telefono_2 is not None:
        db_persona.telefono_2 = obj_in.telefono_2
    
    # Manejo del estado y cascada al usuario
    if obj_in.estado is not None:
        db_persona.estado = obj_in.estado
        # Si la persona tiene un usuario asociado, sincronizamos el estado
        if db_persona.usuario_persona and db_persona.usuario_persona.usuario:
            db_persona.usuario_persona.usuario.estado = obj_in.estado

    await db.commit()
    return await get_persona(db, persona_id)

async def delete_user(db: AsyncSession, user_id: int) -> bool:
    query = select(Usuario).where(Usuario.id == user_id)
    result = await db.execute(query)
    db_user = result.scalar_one_or_none()
    if not db_user:
        return False
    
    await db.delete(db_user)
    await db.commit()
    return True

async def delete_persona(db: AsyncSession, persona_id: int) -> bool:
    # Traemos la persona con su relación de usuario para eliminarlo también si existe
    query = select(Persona).options(
        selectinload(Persona.usuario_persona).selectinload(UsuarioPersona.usuario)
    ).where(Persona.id == persona_id)
    
    result = await db.execute(query)
    db_persona = result.scalar_one_or_none()
    if not db_persona:
        return False
    
    # Si tiene usuario, lo eliminamos primero (o depender del CASCADE si la relación fuera directa)
    # Como es una tabla intermedia con CASCADE, al borrar la persona se borra el link.
    # Pero el Usuario quedaría huérfano. Mejor borrar el usuario explícitamente si existe.
    if db_persona.usuario_persona and db_persona.usuario_persona.usuario:
        await db.delete(db_persona.usuario_persona.usuario)
    
    await db.delete(db_persona)
    await db.commit()
    return True

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.core.config import settings
from app.core.security import ALGORITHM
from app.db.session import get_db
from app.models.user import Usuario, UsuarioPersona
from app.schemas.user import TokenData

oauth2_scheme = OAuth2PasswordBearer(tokenUrl=f"{settings.API_V1_STR}/login/access-token")

async def get_current_user(
    db: AsyncSession = Depends(get_db), token: str = Depends(oauth2_scheme)
) -> Usuario:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Credenciales invalidas o token expirado",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
        token_data = TokenData(username=user_id)
    except JWTError:
        raise credentials_exception
        
    from sqlalchemy.orm import selectinload
    query = select(Usuario).options(
        selectinload(Usuario.roles),
        selectinload(Usuario.usuario_persona).selectinload(UsuarioPersona.persona)
    ).where(Usuario.id == int(token_data.username))
    
    result = await db.execute(query)
    user = result.scalar_one_or_none()
    
    if user is None:
        raise credentials_exception
    return user

async def get_current_admin(
    current_user: Usuario = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> Usuario:
    # Check if user has Administrator role
    from sqlalchemy.orm import selectinload
    query = select(Usuario).options(selectinload(Usuario.roles)).where(Usuario.id == current_user.id)
    result = await db.execute(query)
    user = result.scalar_one()
    
    if not any(role.nombre == "Administrador" for role in user.roles):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="El usuario no tiene privilegios de administrador"
        )
    return user

async def get_current_director(
    current_user: Usuario = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> Usuario:
    # Verificar si el usuario tiene rol de Director o Administrador
    from sqlalchemy.orm import selectinload
    query = select(Usuario).options(selectinload(Usuario.roles)).where(Usuario.id == current_user.id)
    result = await db.execute(query)
    user = result.scalar_one()
    
    if not any(role.nombre in ["Director", "Administrador"] for role in user.roles):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="El usuario no tiene privilegios de director"
        )
    return user

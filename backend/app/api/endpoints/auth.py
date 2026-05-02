from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.core.security import verify_password, create_access_token
from app.schemas.user import Token
from app.crud.crud_user import get_user_by_username

router = APIRouter()

@router.post("/login/access-token", response_model=Token)
async def login_access_token(
    db: AsyncSession = Depends(get_db),
    form_data: OAuth2PasswordRequestForm = Depends()
) -> Any:
    """
    OAuth2 compatible token login, get an access token for future requests
    """
    # Buscamos al usuario en base de datos de forma asincrónica
    user = await get_user_by_username(db, username=form_data.username)
    
    if not user:
        raise HTTPException(status_code=400, detail="Identificador o contraseña incorrectos")
    
    if not verify_password(form_data.password, user.password_hash):
        raise HTTPException(status_code=400, detail="Identificador o contraseña incorrectos")
        
    if user.estado != 'Activo':
        raise HTTPException(status_code=400, detail="El usuario se encuentra inactivo")

    # Si todo sale bien generamos y regresamos el JWT
    return {
        "access_token": create_access_token(user.id),
        "token_type": "bearer",
    }

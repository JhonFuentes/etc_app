from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.core.security import verify_password, create_access_token
from app.schemas.user import Token
from app.crud.crud_user import get_user_by_username

router = APIRouter()

failed_login_attempts = {}

@router.post("/login/access-token", response_model=Token)
async def login_access_token(
    db: AsyncSession = Depends(get_db),
    form_data: OAuth2PasswordRequestForm = Depends()
) -> Any:
    """
    OAuth2 compatible token login, get an access token for future requests
    """
    username = form_data.username
    
    # Verificar si la cuenta está bloqueada temporalmente en memoria
    if failed_login_attempts.get(username, 0) >= 10:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Cuenta bloqueada por seguridad. Demasiados intentos fallidos (10/10)."
        )

    # Buscamos al usuario en base de datos de forma asincrónica
    user = await get_user_by_username(db, username=username)
    
    login_error = "Identificador o contraseña incorrectos"
    
    if not user or not verify_password(form_data.password, user.password_hash):
        # Incrementar contador de fallos
        failed_login_attempts[username] = failed_login_attempts.get(username, 0) + 1
        count = failed_login_attempts[username]
        
        if count >= 10:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Máximo de intentos alcanzado. Su cuenta ha sido bloqueada temporalmente."
            )
        
        if count > 5:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"{login_error}. Advertencia: Intento {count}/10. Su cuenta se bloqueará al décimo intento."
            )
            
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=login_error)
        
    if user.estado != 'Activo':
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="El usuario se encuentra inactivo")

    # Si todo sale bien, reseteamos los intentos y generamos el JWT
    failed_login_attempts[username] = 0
    return {
        "access_token": create_access_token(user.id),
        "token_type": "bearer",
    }

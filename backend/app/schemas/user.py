from pydantic import BaseModel, EmailStr
from typing import Optional, List

# -------- ROLES --------
class RolResponse(BaseModel):
    id: int
    nombre: str
    estado: str
    
    class Config:
        from_attributes = True

# -------- PERSONAS --------
class PersonaBase(BaseModel):
    nombres: str
    apellido_paterno: str
    apellido_materno: Optional[str] = None
    cedula_identidad: str
    correo: EmailStr
    fecha_nacimiento: Optional[str] = None
    horas_practicas: Optional[int] = 0
    telefono_1: str
    telefono_2: Optional[str] = None

class PersonaCreate(PersonaBase):
    create_user: bool = False
    roles: Optional[List[int]] = None
    rol: Optional[str] = None
    username: Optional[str] = None
    password: Optional[str] = None

class PersonaUpdate(BaseModel):
    nombres: Optional[str] = None
    apellido_paterno: Optional[str] = None
    apellido_materno: Optional[str] = None
    cedula_identidad: Optional[str] = None
    correo: Optional[EmailStr] = None
    fecha_nacimiento: Optional[str] = None
    horas_practicas: Optional[int] = None
    telefono_1: Optional[str] = None
    telefono_2: Optional[str] = None
    estado: Optional[str] = None

class PersonaResponse(PersonaBase):
    id: int
    estado: str
    
    class Config:
        from_attributes = True

# -------- USUARIOS --------
class UsuarioBase(BaseModel):
    username: str

class UsuarioCreate(UsuarioBase):
    password: str

class UsuarioCreateFromPersona(BaseModel):
    persona_id: int
    roles: Optional[List[int]] = None

class UsuarioUpdate(BaseModel):
    username: Optional[str] = None
    password: Optional[str] = None
    estado: Optional[str] = None
    roles: Optional[List[int]] = None
    persona: Optional[PersonaUpdate] = None

class UsuarioResponse(UsuarioBase):
    id: int
    estado: str
    debe_cambiar_password: bool
    roles: List[RolResponse] = []
    
    class Config:
        from_attributes = True

class UsuarioCompletoResponse(UsuarioResponse):
    persona: Optional[PersonaResponse] = None

class UsuariosPaginatedResponse(BaseModel):
    items: List[UsuarioCompletoResponse]
    total: int

# -------- TOKENS --------
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

from pydantic import BaseModel
from typing import Optional, List

# -------- AULAS --------
class AulaBase(BaseModel):
    nombre: str
    capacidad: int
    estado: Optional[str] = "Activo"

class AulaCreate(AulaBase):
    pass

class AulaUpdate(BaseModel):
    nombre: Optional[str] = None
    capacidad: Optional[int] = None
    estado: Optional[str] = None

class AulaResponse(AulaBase):
    id: int
    
    class Config:
        from_attributes = True

# -------- SEDES --------
class SedeBase(BaseModel):
    nombre: str
    direccion: Optional[str] = None
    estado: Optional[str] = "Activo"

class SedeCreate(SedeBase):
    pass

class SedeUpdate(BaseModel):
    nombre: Optional[str] = None
    direccion: Optional[str] = None
    estado: Optional[str] = None

class SedeResponse(SedeBase):
    id: int
    aulas: List[AulaResponse] = []
    
    class Config:
        from_attributes = True

from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, Date
from sqlalchemy.orm import relationship
from app.db.session import Base

class Rol(Base):
    __tablename__ = "roles"
    
    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(50), unique=True, nullable=False)
    estado = Column(String(20), default="Activo")

class Persona(Base):
    __tablename__ = "personas"
    
    id = Column(Integer, primary_key=True, index=True)
    nombres = Column(String(100), nullable=False)
    apellido_paterno = Column(String(100), nullable=False)
    apellido_materno = Column(String(100), nullable=True)
    cedula_identidad = Column(String(50), unique=True, nullable=False)
    correo = Column(String(150), unique=True, index=True, nullable=False)
    fecha_nacimiento = Column(Date, nullable=True)
    horas_practicas = Column(Integer, default=0)
    telefono_1 = Column(String(20), nullable=False)
    telefono_2 = Column(String(20), nullable=True)
    estado = Column(String(20), default="Activo")
    
    usuario_persona = relationship("UsuarioPersona", back_populates="persona", uselist=False, cascade="all, delete-orphan")

class Usuario(Base):
    __tablename__ = "usuarios"
    
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    debe_cambiar_password = Column(Boolean, default=True)
    estado = Column(String(20), default="Activo")
    
    roles = relationship("Rol", secondary="usuario_rol")
    usuario_persona = relationship("UsuarioPersona", back_populates="usuario", uselist=False, cascade="all, delete-orphan")

    @property
    def persona(self):
        if self.usuario_persona:
            return self.usuario_persona.persona
        return None

class UsuarioRol(Base):
    __tablename__ = "usuario_rol"
    
    usuario_id = Column(Integer, ForeignKey("usuarios.id", ondelete="CASCADE"), primary_key=True)
    rol_id = Column(Integer, ForeignKey("roles.id", ondelete="RESTRICT"), primary_key=True)

class UsuarioPersona(Base):
    __tablename__ = "usuario_persona"
    
    usuario_id = Column(Integer, ForeignKey("usuarios.id", ondelete="CASCADE"), primary_key=True, unique=True)
    persona_id = Column(Integer, ForeignKey("personas.id", ondelete="CASCADE"), primary_key=True, unique=True)
    
    usuario = relationship("Usuario", back_populates="usuario_persona")
    persona = relationship("Persona", back_populates="usuario_persona")

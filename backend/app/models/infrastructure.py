from sqlalchemy import Column, Integer, String, Text, ForeignKey, Table
from sqlalchemy.orm import relationship
from app.db.session import Base

# Association table for Sedes and Aulas (if many-to-many, though schema says one-to-many usually)
# Actually schema says: CREATE TABLE sede_aula (sede_id INT ..., aula_id INT ...)
sede_aula = Table(
    "sede_aula",
    Base.metadata,
    Column("sede_id", Integer, ForeignKey("sedes.id", ondelete="CASCADE"), primary_key=True),
    Column("aula_id", Integer, ForeignKey("aulas.id", ondelete="CASCADE"), primary_key=True),
)

class Sede(Base):
    __tablename__ = "sedes"
    
    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(100), nullable=False)
    direccion = Column(Text, nullable=True)
    estado = Column(String(20), default="Activo")
    
    aulas = relationship("Aula", secondary=sede_aula, back_populates="sedes")

class Aula(Base):
    __tablename__ = "aulas"
    
    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(50), nullable=False)
    capacidad = Column(Integer, nullable=False)
    estado = Column(String(20), default="Activo")
    
    sedes = relationship("Sede", secondary=sede_aula, back_populates="aulas")
    grupos = relationship("Grupo", secondary="grupo_aula", back_populates="aulas")

from sqlalchemy import Column, Integer, String, Date, DateTime, ForeignKey, Table, Time, DECIMAL, func
from sqlalchemy.orm import relationship
from app.db.session import Base

# Association Tables
class CarreraMateria(Base):
    __tablename__ = "carrera_materia"
    carrera_id = Column(Integer, ForeignKey("carreras.id", ondelete="CASCADE"), primary_key=True)
    materia_id = Column(Integer, ForeignKey("materias.id", ondelete="CASCADE"), primary_key=True)
    semestre_o_nivel = Column(Integer, nullable=False)
    
    carrera = relationship("Carrera", back_populates="materia_links")
    materia = relationship("Materia", back_populates="carrera_links")

grupo_materia = Table(
    "grupo_materia",
    Base.metadata,
    Column("grupo_id", Integer, ForeignKey("grupos.id", ondelete="CASCADE"), primary_key=True),
    Column("materia_id", Integer, ForeignKey("materias.id", ondelete="CASCADE"), primary_key=True),
)

grupo_horario = Table(
    "grupo_horario",
    Base.metadata,
    Column("grupo_id", Integer, ForeignKey("grupos.id", ondelete="CASCADE"), primary_key=True),
    Column("horario_id", Integer, ForeignKey("horarios.id", ondelete="CASCADE"), primary_key=True),
)

grupo_aula = Table(
    "grupo_aula",
    Base.metadata,
    Column("grupo_id", Integer, ForeignKey("grupos.id", ondelete="CASCADE"), primary_key=True),
    Column("aula_id", Integer, ForeignKey("aulas.id", ondelete="CASCADE"), primary_key=True),
)

class PeriodoLectivo(Base):
    __tablename__ = "periodos_lectivos"
    
    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(100), nullable=False)
    fecha_inicio = Column(Date, nullable=False)
    fecha_fin = Column(Date, nullable=False)
    estado = Column(String(20), default="Activo")
    
    modulos = relationship("Modulo", back_populates="periodo", cascade="all, delete-orphan")

class Modulo(Base):
    __tablename__ = "modulos"
    
    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(100), nullable=False)
    periodo_id = Column(Integer, ForeignKey("periodos_lectivos.id", ondelete="CASCADE"), nullable=False)
    fecha_inicio = Column(Date, nullable=False)
    fecha_fin = Column(Date, nullable=False)
    estado = Column(String(20), default="Activo")
    
    periodo = relationship("PeriodoLectivo", back_populates="modulos")
    grupos = relationship("Grupo", back_populates="modulo", cascade="all, delete-orphan")

class Carrera(Base):
    __tablename__ = "carreras"
    
    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(150), nullable=False)
    total_creditos = Column(Integer)
    estado = Column(String(20), default="Activo")
    
    materia_links = relationship("CarreraMateria", back_populates="carrera", cascade="all, delete-orphan")
    materias = relationship("Materia", secondary="carrera_materia", back_populates="carreras", viewonly=True)

class Materia(Base):
    __tablename__ = "materias"
    
    id = Column(Integer, primary_key=True, index=True)
    codigo = Column(String(7), nullable=True)
    nombre = Column(String(150), nullable=False)
    creditos = Column(Integer, nullable=False)
    estado = Column(String(20), default="Activo")
    
    carrera_links = relationship("CarreraMateria", back_populates="materia", cascade="all, delete-orphan")
    carreras = relationship("Carrera", secondary="carrera_materia", back_populates="materias", viewonly=True)
    grupos = relationship("Grupo", secondary=grupo_materia, back_populates="materias")

class Grupo(Base):
    __tablename__ = "grupos"
    
    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(50), nullable=False)
    codigo_cohorte = Column(String(50), nullable=True, index=True)
    modulo_id = Column(Integer, ForeignKey("modulos.id", ondelete="CASCADE"), nullable=False)
    cupo_maximo = Column(Integer, default=30)
    estado = Column(String(20), default="Activo")
    comentario_avance = Column(String, nullable=True)
    
    modulo = relationship("Modulo", back_populates="grupos")
    materias = relationship("Materia", secondary=grupo_materia, back_populates="grupos")
    horarios = relationship("Horario", secondary=grupo_horario)
    aulas = relationship("Aula", secondary=grupo_aula, back_populates="grupos")
    docentes = relationship("Persona", secondary="docente_grupo")
    estudiantes = relationship("Persona", secondary="estudiante_grupo")

class Horario(Base):
    __tablename__ = "horarios"
    
    id = Column(Integer, primary_key=True, index=True)
    dia_semana = Column(String(15), nullable=False)
    hora_inicio = Column(Time, nullable=False)
    hora_fin = Column(Time, nullable=False)
    estado = Column(String(20), default="Activo")

class EstudianteGrupo(Base):
    __tablename__ = "estudiante_grupo"
    
    id = Column(Integer, primary_key=True, index=True)
    estudiante_id = Column(Integer, ForeignKey("personas.id", ondelete="CASCADE"))
    grupo_id = Column(Integer, ForeignKey("grupos.id", ondelete="CASCADE"))
    estado_inscripcion = Column(String(20), default="Cursando")

    estudiante = relationship("Persona")
    grupo = relationship("Grupo", back_populates="estudiantes_rel") # Cambiado para evitar conflictos
    calificaciones = relationship("Calificacion", back_populates="inscripcion", cascade="all, delete-orphan")
    asistencias = relationship("Asistencia", back_populates="inscripcion", cascade="all, delete-orphan")

class EstudianteCarrera(Base):
    __tablename__ = "estudiante_carrera"
    
    id = Column(Integer, primary_key=True, index=True)
    estudiante_id = Column(Integer, ForeignKey("personas.id", ondelete="CASCADE"))
    carrera_id = Column(Integer, ForeignKey("carreras.id", ondelete="CASCADE"))
    fecha_inscripcion = Column(Date, nullable=False, server_default=func.current_date())
    estado = Column(String(20), default="Activo")

    estudiante = relationship("Persona")
    carrera = relationship("Carrera")

class DocenteGrupo(Base):
    __tablename__ = "docente_grupo"
    
    docente_id = Column(Integer, ForeignKey("personas.id", ondelete="CASCADE"), primary_key=True)
    grupo_id = Column(Integer, ForeignKey("grupos.id", ondelete="CASCADE"), primary_key=True)
    estado = Column(String(20), default="Activo")

class EsquemaEvaluacion(Base):
    __tablename__ = "esquema_evaluacion"
    
    id = Column(Integer, primary_key=True, index=True)
    grupo_id = Column(Integer, ForeignKey("grupos.id", ondelete="CASCADE"), nullable=False)
    nombre_corte = Column(String(50), nullable=False)
    porcentaje = Column(DECIMAL(5, 2), nullable=False)
    estado = Column(String(20), default="Activo")

    grupo = relationship("Grupo", back_populates="esquemas")
    calificaciones = relationship("Calificacion", back_populates="esquema", cascade="all, delete-orphan")

class Calificacion(Base):
    __tablename__ = "calificaciones"
    
    id = Column(Integer, primary_key=True, index=True)
    estudiante_grupo_id = Column(Integer, ForeignKey("estudiante_grupo.id", ondelete="CASCADE"), nullable=False)
    esquema_id = Column(Integer, ForeignKey("esquema_evaluacion.id", ondelete="CASCADE"), nullable=False)
    nota = Column(DECIMAL(5, 2), nullable=False)
    observaciones = Column(String, nullable=True)
    estado = Column(String(20), default="Vigente")

    esquema = relationship("EsquemaEvaluacion", back_populates="calificaciones")
    inscripcion = relationship("EstudianteGrupo", back_populates="calificaciones")

class Asistencia(Base):
    __tablename__ = "asistencias"
    
    id = Column(Integer, primary_key=True, index=True)
    estudiante_grupo_id = Column(Integer, ForeignKey("estudiante_grupo.id", ondelete="CASCADE"), nullable=False)
    fecha = Column(Date, nullable=False)
    estado = Column(String(15), nullable=False)
    observaciones = Column(String, nullable=True)

    inscripcion = relationship("EstudianteGrupo", back_populates="asistencias")

# Update Grupo
Grupo.estudiantes_rel = relationship("EstudianteGrupo", back_populates="grupo", cascade="all, delete-orphan")
Grupo.esquemas = relationship("EsquemaEvaluacion", back_populates="grupo", cascade="all, delete-orphan")

from datetime import datetime  # kept for backward compat in other modules

class SolicitudHoras(Base):
    __tablename__ = "solicitudes_horas_practicas"
    
    id = Column(Integer, primary_key=True, index=True)
    estudiante_id = Column(Integer, ForeignKey("personas.id", ondelete="CASCADE"), nullable=False)
    cantidad_horas = Column(Integer, nullable=False)
    descripcion = Column(String, nullable=True)
    estado = Column(String(20), default="Pendiente") # 'Pendiente', 'Aprobado', 'Rechazado'
    fecha_solicitud = Column(DateTime, server_default=func.now())
    fecha_procesado = Column(DateTime, nullable=True)
    observaciones_director = Column(String, nullable=True)
    procesado_por = Column(Integer, ForeignKey("personas.id"), nullable=True)

    estudiante = relationship("Persona", foreign_keys=[estudiante_id])
    director = relationship("Persona", foreign_keys=[procesado_por])

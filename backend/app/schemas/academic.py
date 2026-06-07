from pydantic import BaseModel
from typing import Optional, List, Any
from datetime import date, time, datetime
from app.schemas.user import PersonaResponse
from app.schemas.infrastructure import AulaResponse

# -------- HORARIOS --------
class HorarioBase(BaseModel):
    dia_semana: str
    hora_inicio: time
    hora_fin: time
    estado: Optional[str] = "Activo"

class HorarioResponse(HorarioBase):
    id: int
    class Config:
        from_attributes = True

# -------- CARRERAS --------
class CarreraBase(BaseModel):
    nombre: str
    total_creditos: Optional[int] = None
    estado: Optional[str] = "Activo"

class CarreraCreate(CarreraBase):
    pass

class CarreraUpdate(BaseModel):
    nombre: Optional[str] = None
    total_creditos: Optional[int] = None
    estado: Optional[str] = None

class CarreraBasicResponse(CarreraBase):
    id: int
    class Config:
        from_attributes = True

# -------- CARRERA_MATERIA --------
class CarreraMateriaResponse(BaseModel):
    carrera_id: int
    semestre_o_nivel: int
    carrera: Optional[CarreraBase] = None
    
    class Config:
        from_attributes = True

# -------- MATERIAS --------
class MateriaBase(BaseModel):
    codigo: Optional[str] = None
    nombre: str
    creditos: int
    estado: Optional[str] = "Activo"

class MateriaCreate(MateriaBase):
    pass

class MateriaBulkCreate(BaseModel):
    codigo: Optional[str] = None
    nombre: str
    creditos: int
    carrera: Optional[str] = None
    semestre: Optional[int] = None

class MateriaUpdate(BaseModel):
    codigo: Optional[str] = None
    nombre: Optional[str] = None
    creditos: Optional[int] = None
    estado: Optional[str] = None

class MateriaResponse(MateriaBase):
    id: int
    carrera_links: List[CarreraMateriaResponse] = []
    class Config:
        from_attributes = True

# -------- CARRERA_RESPONSE --------
class CarreraResponse(CarreraBase):
    id: int
    materias: List[MateriaResponse] = []
    class Config:
        from_attributes = True

# -------- MODULOS --------
class ModuloBase(BaseModel):
    nombre: str
    fecha_inicio: date
    fecha_fin: date
    estado: Optional[str] = "Activo"

class ModuloCreate(ModuloBase):
    periodo_id: int

class ModuloUpdate(BaseModel):
    nombre: Optional[str] = None
    fecha_inicio: Optional[date] = None
    fecha_fin: Optional[date] = None
    estado: Optional[str] = None

class ModuloResponse(ModuloBase):
    id: int
    periodo_id: int
    
    class Config:
        from_attributes = True

# -------- GRUPOS --------
class GrupoBase(BaseModel):
    nombre: str
    codigo_cohorte: Optional[str] = None
    cupo_maximo: int = 30
    estado: Optional[str] = "Activo"

class GrupoCreate(GrupoBase):
    modulo_id: int
    aula_id: Optional[int] = None
    horarios: Optional[List[HorarioBase]] = []

class GrupoUpdate(BaseModel):
    nombre: Optional[str] = None
    codigo_cohorte: Optional[str] = None
    cupo_maximo: Optional[int] = None
    estado: Optional[str] = None
    aula_id: Optional[int] = None
    horarios: Optional[List[HorarioBase]] = []

class GrupoResponse(GrupoBase):
    id: int
    modulo_id: int
    modulo: Optional[ModuloResponse] = None
    materias: List[MateriaResponse] = []
    horarios: List[HorarioResponse] = []
    aulas: List[AulaResponse] = []
    docentes: List[PersonaResponse] = []
    estudiantes: List[PersonaResponse] = []
    
    class Config:
        from_attributes = True

# -------- PERIODOS LECTIVOS --------
class PeriodoLectivoBase(BaseModel):
    nombre: str
    fecha_inicio: date
    fecha_fin: date
    estado: Optional[str] = "Activo"

class PeriodoLectivoCreate(PeriodoLectivoBase):
    pass

class PeriodoLectivoUpdate(BaseModel):
    nombre: Optional[str] = None
    fecha_inicio: Optional[date] = None
    fecha_fin: Optional[date] = None
    estado: Optional[str] = None

class PeriodoLectivoResponse(PeriodoLectivoBase):
    id: int
    modulos: List[ModuloResponse] = []
    
    class Config:
        from_attributes = True

# -------- DOCENTE MODULE SCHEMAS --------

class EsquemaEvaluacionBase(BaseModel):
    nombre_corte: str
    porcentaje: float
    estado: Optional[str] = "Activo"

class EsquemaEvaluacionCreate(EsquemaEvaluacionBase):
    grupo_id: int

class EsquemaEvaluacionUpdate(BaseModel):
    nombre_corte: Optional[str] = None
    porcentaje: Optional[float] = None
    estado: Optional[str] = None


class EsquemaEvaluacionResponse(EsquemaEvaluacionBase):
    id: int
    grupo_id: int
    class Config:
        from_attributes = True

class CalificacionBase(BaseModel):
    nota: float
    observaciones: Optional[str] = None
    estado: Optional[str] = "Vigente"

class CalificacionCreate(CalificacionBase):
    estudiante_grupo_id: int
    esquema_id: int

class CalificacionResponse(CalificacionBase):
    id: int
    estudiante_grupo_id: int
    esquema_id: int
    class Config:
        from_attributes = True

class AsistenciaBase(BaseModel):
    fecha: date
    estado: str # Presente, Ausente, Justificado
    observaciones: Optional[str] = None

class AsistenciaCreate(AsistenciaBase):
    estudiante_grupo_id: int

class AsistenciaResponse(AsistenciaBase):
    id: int
    estudiante_grupo_id: int
    class Config:
        from_attributes = True

# Response extended for group details in teacher view
class EstudianteGrupoResponse(BaseModel):
    id: int
    estudiante: PersonaResponse
    estado_inscripcion: str
    calificaciones: List[CalificacionResponse] = []
    asistencias: List[AsistenciaResponse] = []

    class Config:
        from_attributes = True

class GrupoDocenteDetailResponse(GrupoResponse):
    esquemas: List[EsquemaEvaluacionResponse] = []
    estudiantes_detalle: List[EstudianteGrupoResponse] = []

class MateriaBasicResponse(MateriaBase):
    id: int
    class Config:
        from_attributes = True

class GrupoEstudianteResponse(GrupoBase):
    id: int
    modulo_id: int
    modulo: Optional[ModuloResponse] = None
    materias: List[MateriaBasicResponse] = []
    horarios: List[HorarioResponse] = []
    aulas: List[AulaResponse] = []
    docentes: List[PersonaResponse] = []
    esquemas: List[EsquemaEvaluacionResponse] = []
    
    class Config:
        from_attributes = True

class MiHistorialResponse(BaseModel):
    id: int
    estado_inscripcion: str
    grupo: Optional[GrupoEstudianteResponse] = None
    calificaciones: List[CalificacionResponse] = []
    asistencias: List[AsistenciaResponse] = []

    class Config:
        from_attributes = True

# -------- SOLICITUDES DE HORAS --------
class SolicitudHorasBase(BaseModel):
    cantidad_horas: int
    descripcion: Optional[str] = None

class SolicitudHorasCreate(SolicitudHorasBase):
    pass

class SolicitudHorasUpdate(BaseModel):
    estado: str # 'Aprobado', 'Rechazado'
    observaciones_director: Optional[str] = None

class SolicitudHorasResponse(SolicitudHorasBase):
    id: int
    estudiante_id: int
    estado: str
    fecha_solicitud: Optional[datetime] = None
    fecha_procesado: Optional[datetime] = None
    observaciones_director: Optional[str] = None
    procesado_por: Optional[int] = None
    estudiante: Optional[PersonaResponse] = None
    director: Optional[PersonaResponse] = None

    class Config:
        from_attributes = True

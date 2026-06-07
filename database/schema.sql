-- Tablas principales (Entidades Superiores)

CREATE TABLE periodos_lectivos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL, -- Ej: 'Año Escolar 2026'
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE NOT NULL,
    estado VARCHAR(20) DEFAULT 'Activo' CHECK (estado IN ('Planeado', 'Activo', 'Cerrado'))
);

CREATE TABLE modulos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL, -- Ejemplo: 'Módulo Abril'
    periodo_id INT NOT NULL REFERENCES periodos_lectivos(id) ON DELETE RESTRICT,
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE NOT NULL,
    estado VARCHAR(20) DEFAULT 'Activo' CHECK (estado IN ('Activo', 'Planeado', 'En Curso', 'Finalizado'))
);

CREATE TABLE personas (
    id SERIAL PRIMARY KEY,
    nombres VARCHAR(100) NOT NULL,
    apellido_paterno VARCHAR(100) NOT NULL,
    apellido_materno VARCHAR(100), -- Nulo permitido si solo tiene un apellido
    cedula_identidad VARCHAR(50) UNIQUE NOT NULL, -- Tipo de documento obviado, se asume C.I.
    correo VARCHAR(150) UNIQUE NOT NULL,
    fecha_nacimiento DATE, -- Nueva columna solicitada
    horas_practicas INT DEFAULT 0, -- Nueva columna solicitada
    telefono_1 VARCHAR(20) NOT NULL,
    telefono_2 VARCHAR(20),
    estado VARCHAR(20) DEFAULT 'Activo' CHECK (estado IN ('Activo', 'Inactivo', 'Suspendido', 'Egresado'))
);

CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    debe_cambiar_password BOOLEAN DEFAULT TRUE,
    estado VARCHAR(20) DEFAULT 'Activo' CHECK (estado IN ('Activo', 'Bloqueado', 'Inactivo'))
);

CREATE TABLE roles (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) UNIQUE NOT NULL,
    estado VARCHAR(20) DEFAULT 'Activo' CHECK (estado IN ('Activo', 'Inactivo'))
);

CREATE TABLE sedes (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    direccion TEXT,
    estado VARCHAR(20) DEFAULT 'Activo' CHECK (estado IN ('Activo', 'Mantenimiento', 'Cerrada'))
);

CREATE TABLE carreras (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    total_creditos INT,
    estado VARCHAR(20) DEFAULT 'Activo' CHECK (estado IN ('Activa', 'Activo', 'Descontinuada'))
);

CREATE TABLE materias (
    id SERIAL PRIMARY KEY,
    codigo VARCHAR(7),
    nombre VARCHAR(150) NOT NULL,
    creditos INT NOT NULL,
    estado VARCHAR(20) DEFAULT 'Activo' CHECK (estado IN ('Activo', 'Obsoleta'))
);

CREATE TABLE materia_prerrequisito (
    materia_id INT REFERENCES materias(id) ON DELETE RESTRICT,
    prerrequisito_id INT REFERENCES materias(id) ON DELETE RESTRICT,
    PRIMARY KEY (materia_id, prerrequisito_id)
);

CREATE TABLE grupos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    codigo_cohorte VARCHAR(50),
    modulo_id INT NOT NULL REFERENCES modulos(id) ON DELETE RESTRICT,
    cupo_maximo INT NOT NULL DEFAULT 30,
    estado VARCHAR(20) DEFAULT 'Activo' CHECK (estado IN ('Activo', 'Planeado', 'En Curso', 'Finalizado', 'Cancelado')),
    comentario_avance TEXT
);

CREATE TABLE aulas (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    capacidad INT NOT NULL,
    estado VARCHAR(20) DEFAULT 'Activo' CHECK (estado IN ('Activo', 'Inhabilitada'))
);

CREATE TABLE horarios (
    id SERIAL PRIMARY KEY,
    dia_semana VARCHAR(15) NOT NULL,
    hora_inicio TIME NOT NULL,
    hora_fin TIME NOT NULL,
    estado VARCHAR(20) DEFAULT 'Activo' CHECK (estado IN ('Activo', 'Inactivo'))
);

-- Tablas intermedias (Relaciones optimizadas)

CREATE TABLE usuario_rol (
    usuario_id INT REFERENCES usuarios(id) ON DELETE CASCADE, 
    rol_id INT REFERENCES roles(id) ON DELETE RESTRICT,
    PRIMARY KEY (usuario_id, rol_id)
);

CREATE TABLE usuario_persona (
    usuario_id INT REFERENCES usuarios(id) ON DELETE CASCADE UNIQUE,
    persona_id INT REFERENCES personas(id) ON DELETE CASCADE UNIQUE,
    PRIMARY KEY (usuario_id, persona_id)
);

CREATE TABLE estudiante_carrera (
    id SERIAL PRIMARY KEY,
    estudiante_id INT REFERENCES personas(id) ON DELETE CASCADE,
    carrera_id INT REFERENCES carreras(id) ON DELETE CASCADE,
    fecha_inscripcion DATE NOT NULL DEFAULT CURRENT_DATE,
    estado VARCHAR(20) DEFAULT 'Activo' CHECK (estado IN ('Activo', 'Suspendido', 'Graduado', 'Desertor')),
    UNIQUE(estudiante_id, carrera_id)
);

CREATE TABLE sede_carrera (
    sede_id INT REFERENCES sedes(id) ON DELETE CASCADE,
    carrera_id INT REFERENCES carreras(id) ON DELETE CASCADE,
    PRIMARY KEY (sede_id, carrera_id)
);

CREATE TABLE carrera_materia (
    carrera_id INT REFERENCES carreras(id) ON DELETE CASCADE,
    materia_id INT REFERENCES materias(id) ON DELETE CASCADE,
    semestre_o_nivel INT NOT NULL, 
    PRIMARY KEY (carrera_id, materia_id)
);

CREATE TABLE grupo_materia (
    grupo_id INT REFERENCES grupos(id) ON DELETE CASCADE,
    materia_id INT REFERENCES materias(id) ON DELETE CASCADE,
    PRIMARY KEY (grupo_id, materia_id)
);

-- DOCENTES Y GRUPOS
CREATE TABLE docente_grupo (
    docente_id INT REFERENCES personas(id) ON DELETE CASCADE,
    grupo_id INT REFERENCES grupos(id) ON DELETE CASCADE,
    estado VARCHAR(20) DEFAULT 'Activo' CHECK (estado IN ('Activo', 'Reemplazado', 'Inactivo')),
    PRIMARY KEY (docente_id, grupo_id)
);

CREATE TABLE estudiante_grupo (
    id SERIAL PRIMARY KEY,  
    estudiante_id INT REFERENCES personas(id) ON DELETE CASCADE,
    grupo_id INT REFERENCES grupos(id) ON DELETE CASCADE,
    estado_inscripcion VARCHAR(20) DEFAULT 'Cursando' CHECK (estado_inscripcion IN ('Cursando', 'Aprobado', 'Reprobado', 'Retirado')),
    UNIQUE(estudiante_id, grupo_id)
);

CREATE TABLE esquema_evaluacion (
    id SERIAL PRIMARY KEY,
    grupo_id INT REFERENCES grupos(id) ON DELETE CASCADE,
    nombre_corte VARCHAR(50) NOT NULL, 
    porcentaje DECIMAL(5,2) NOT NULL CHECK (porcentaje > 0 AND porcentaje <= 100),
    estado VARCHAR(20) DEFAULT 'Activo' CHECK (estado IN ('Activo', 'Inactivo'))
);

CREATE TABLE calificaciones (
    id SERIAL PRIMARY KEY,
    estudiante_grupo_id INT REFERENCES estudiante_grupo(id) ON DELETE CASCADE,
    esquema_id INT REFERENCES esquema_evaluacion(id) ON DELETE CASCADE,
    nota DECIMAL(5,2) NOT NULL CHECK (nota >= 0 AND nota <= 100),
    observaciones TEXT,
    estado VARCHAR(20) DEFAULT 'Vigente' CHECK (estado IN ('Vigente', 'Anulada')),
    UNIQUE(estudiante_grupo_id, esquema_id)
);

CREATE TABLE auditoria_notas (
    id SERIAL PRIMARY KEY,
    calificacion_id INT REFERENCES calificaciones(id) ON DELETE CASCADE,
    nota_anterior DECIMAL(5,2),
    nota_nueva DECIMAL(5,2) NOT NULL,
    usuario_id INT REFERENCES usuarios(id) ON DELETE RESTRICT, 
    fecha_cambio TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    motivo TEXT
);

CREATE TABLE asistencias (
    id SERIAL PRIMARY KEY,
    estudiante_grupo_id INT REFERENCES estudiante_grupo(id) ON DELETE CASCADE,
    fecha DATE NOT NULL,
    estado VARCHAR(15) NOT NULL, 
    observaciones TEXT
);

CREATE TABLE historial_academico (
    id SERIAL PRIMARY KEY,
    estudiante_id INT REFERENCES personas(id) ON DELETE CASCADE,
    materia_id INT REFERENCES materias(id) ON DELETE CASCADE,
    nota_final DECIMAL(5,2),
    estado VARCHAR(20) NOT NULL CHECK (estado IN ('Aprobada', 'Reprobada', 'Homologada', 'Anulada')), 
    fecha_registro DATE DEFAULT CURRENT_DATE,
    observacion TEXT
);

CREATE TABLE grupo_horario (
    grupo_id INT REFERENCES grupos(id) ON DELETE CASCADE,
    horario_id INT REFERENCES horarios(id) ON DELETE CASCADE,
    PRIMARY KEY (grupo_id, horario_id)
);

CREATE TABLE grupo_aula (
    grupo_id INT REFERENCES grupos(id) ON DELETE CASCADE,
    aula_id INT REFERENCES aulas(id) ON DELETE CASCADE,
    PRIMARY KEY (grupo_id, aula_id)
);

CREATE TABLE sede_aula (
    sede_id INT REFERENCES sedes(id) ON DELETE CASCADE,
    aula_id INT REFERENCES aulas(id) ON DELETE CASCADE,
    PRIMARY KEY (sede_id, aula_id)
);

-- =========================================================================
-- SOLICITUDES DE HORAS DE PRÁCTICAS PROFESIONALES
-- =========================================================================

CREATE TABLE solicitudes_horas_practicas (
    id SERIAL PRIMARY KEY,
    estudiante_id INT NOT NULL REFERENCES personas(id) ON DELETE CASCADE,
    cantidad_horas INT NOT NULL CHECK (cantidad_horas > 0),
    descripcion TEXT,
    estado VARCHAR(20) DEFAULT 'Pendiente' CHECK (estado IN ('Pendiente', 'Aprobado', 'Rechazado')),
    fecha_solicitud TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_procesado TIMESTAMP,
    observaciones_director TEXT,
    procesado_por INT REFERENCES personas(id) -- ID del director que aprobó/rechazó
);

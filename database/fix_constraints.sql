-- Script para actualizar las restricciones de clave foránea a CASCADE
-- Esto permite eliminar personas, materias, sedes, etc. sin errores de integridad manual

-- 1. Eliminar las restricciones antiguas de estudiante_grupo y docente_grupo
ALTER TABLE estudiante_grupo DROP CONSTRAINT IF EXISTS estudiante_grupo_estudiante_id_fkey;
ALTER TABLE estudiante_grupo DROP CONSTRAINT IF EXISTS estudiante_grupo_grupo_id_fkey;
ALTER TABLE docente_grupo DROP CONSTRAINT IF EXISTS docente_grupo_docente_id_fkey;
ALTER TABLE docente_grupo DROP CONSTRAINT IF EXISTS docente_grupo_grupo_id_fkey;

-- 2. Volver a crearlas con ON DELETE CASCADE
ALTER TABLE estudiante_grupo ADD CONSTRAINT estudiante_grupo_estudiante_id_fkey 
    FOREIGN KEY (estudiante_id) REFERENCES personas(id) ON DELETE CASCADE;
ALTER TABLE estudiante_grupo ADD CONSTRAINT estudiante_grupo_grupo_id_fkey 
    FOREIGN KEY (grupo_id) REFERENCES grupos(id) ON DELETE CASCADE;

ALTER TABLE docente_grupo ADD CONSTRAINT docente_grupo_docente_id_fkey 
    FOREIGN KEY (docente_id) REFERENCES personas(id) ON DELETE CASCADE;
ALTER TABLE docente_grupo ADD CONSTRAINT docente_grupo_grupo_id_fkey 
    FOREIGN KEY (grupo_id) REFERENCES grupos(id) ON DELETE CASCADE;

-- 3. Otras tablas que necesitan CASCADE
ALTER TABLE carrera_materia DROP CONSTRAINT IF EXISTS carrera_materia_materia_id_fkey;
ALTER TABLE carrera_materia ADD CONSTRAINT carrera_materia_materia_id_fkey 
    FOREIGN KEY (materia_id) REFERENCES materias(id) ON DELETE CASCADE;

ALTER TABLE grupo_materia DROP CONSTRAINT IF EXISTS grupo_materia_materia_id_fkey;
ALTER TABLE grupo_materia ADD CONSTRAINT grupo_materia_materia_id_fkey 
    FOREIGN KEY (materia_id) REFERENCES materias(id) ON DELETE CASCADE;

ALTER TABLE estudiante_carrera DROP CONSTRAINT IF EXISTS estudiante_carrera_estudiante_id_fkey;
ALTER TABLE estudiante_carrera ADD CONSTRAINT estudiante_carrera_estudiante_id_fkey 
    FOREIGN KEY (estudiante_id) REFERENCES personas(id) ON DELETE CASCADE;

-- 4. Infraestructura
ALTER TABLE grupo_aula DROP CONSTRAINT IF EXISTS grupo_aula_aula_id_fkey;
ALTER TABLE grupo_aula ADD CONSTRAINT grupo_aula_aula_id_fkey 
    FOREIGN KEY (aula_id) REFERENCES aulas(id) ON DELETE CASCADE;

ALTER TABLE modulos DROP CONSTRAINT IF EXISTS modulos_periodo_id_fkey;
ALTER TABLE modulos ADD CONSTRAINT modulos_periodo_id_fkey 
    FOREIGN KEY (periodo_id) REFERENCES periodos_lectivos(id) ON DELETE CASCADE;

ALTER TABLE grupos DROP CONSTRAINT IF EXISTS grupos_modulo_id_fkey;
ALTER TABLE grupos ADD CONSTRAINT grupos_modulo_id_fkey 
    FOREIGN KEY (modulo_id) REFERENCES modulos(id) ON DELETE CASCADE;

-- 5. Calificaciones y Asistencias
ALTER TABLE calificaciones DROP CONSTRAINT IF EXISTS calificaciones_estudiante_grupo_id_fkey;
ALTER TABLE calificaciones ADD CONSTRAINT calificaciones_estudiante_grupo_id_fkey 
    FOREIGN KEY (estudiante_grupo_id) REFERENCES estudiante_grupo(id) ON DELETE CASCADE;

ALTER TABLE asistencias DROP CONSTRAINT IF EXISTS asistencias_estudiante_grupo_id_fkey;
ALTER TABLE asistencias ADD CONSTRAINT asistencias_estudiante_grupo_id_fkey 
    FOREIGN KEY (estudiante_grupo_id) REFERENCES estudiante_grupo(id) ON DELETE CASCADE;

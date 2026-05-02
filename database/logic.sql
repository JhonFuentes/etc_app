-- =========================================================================
-- ARCHIVO: logic.sql (Funciones, Triggers e Índices Básicos)
-- Diseñado en PL/pgSQL (Sintaxis PostgreSQL, ideal para este tipo de ERPs)
-- =========================================================================

-- =========================================================================
-- 1. ÍNDICES PARA OPTIMIZAR BÚSQUEDAS SELECTIVAS DEL BACKEND
-- =========================================================================

-- Cuando la secretaria o administrador busque estudiantes por su nombre (Lectura altísima)
CREATE INDEX idx_personas_apellidos ON personas (apellido_paterno, apellido_materno);
CREATE INDEX idx_personas_nombres ON personas (nombres);

-- Cuando el profesor entre a su cuenta y quiera cargar la lista de alumnos de su salón
CREATE INDEX idx_estudiante_grupo_clase ON estudiante_grupo (grupo_id);
CREATE INDEX idx_estudiante_grupo_estado ON estudiante_grupo (estado_inscripcion);

-- Cuando se carga en un milisegundo el kárdex/expediente de un estudiante completo
CREATE INDEX idx_historial_alumno ON historial_academico (estudiante_id);

-- Para que el backend calcule rápido las notas sin escanear todas las notas de la escuela
CREATE INDEX idx_calif_estudiante_grupo ON calificaciones (estudiante_grupo_id);


-- =========================================================================
-- 2. DISPARADORES Y FUNCIONALIDAD AUTOMÁTICA (TRIGGERS)
-- =========================================================================


-- -------------------------------------------------------------------------
-- TRIGGER B: AUDITORÍA INVISIBLE DE NOTAS
-- Quita el peso al Backend de estar insertando manualmente Logs.
-- -------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION func_auditor_seguridad_notas()
RETURNS TRIGGER AS $$
BEGIN
    -- Si alguien hace un UPDATE pero la nota es distinta
    IF NEW.nota <> OLD.nota THEN
        INSERT INTO auditoria_notas (
            calificacion_id, 
            nota_anterior, 
            nota_nueva, 
            usuario_id,   -- Si tu App usa sesiones de BD esto se auto-calcula, si no, lo llenas vía Backend
            motivo
        ) VALUES (
            NEW.id,
            OLD.nota,
            NEW.nota,
            NULL, 
            '[AUTOLOG] Nota alterada post-inserción'
        );
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_auditar_notas_auto
AFTER UPDATE ON calificaciones
FOR EACH ROW
EXECUTE FUNCTION func_auditor_seguridad_notas();


-- =========================================================================
-- 3. FUNCIONES DE AYUDA (STORED PROCEDURES) PARA BACKEND
-- =========================================================================

-- -------------------------------------------------------------------------
-- FUNCIÓN: obtener_nota_final_estudiante
-- El Backend no necesita pedir todas las rúbricas y multiplicar porcentajes. 
-- Llama a esta función y la base de datos se lo devuelve ya calculado.
-- -------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION obtener_nota_final_estudiante(p_estudiante_grupo_id INT)
RETURNS DECIMAL(4,2) AS $$
DECLARE
    v_nota_final DECIMAL(4,2);
BEGIN
    -- Multiplica cada nota por el (porcentaje / 100) del esquema de corte
    SELECT COALESCE(SUM(c.nota * (e.porcentaje / 100.0)), 0)
    INTO v_nota_final
    FROM calificaciones c
    JOIN esquema_evaluacion e ON c.esquema_id = e.id
    WHERE c.estudiante_grupo_id = p_estudiante_grupo_id
      AND c.estado = 'Vigente'
      AND e.estado = 'Activo';
      
    RETURN v_nota_final;
END;
$$ LANGUAGE plpgsql;

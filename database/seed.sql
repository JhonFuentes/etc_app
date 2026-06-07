-- =========================================================================
-- ARCHIVO: seed.sql (Mock Data Avanzado)
-- Contiene las simulaciones de "Estudiante/Docente", "Doble Carrera", 
-- "Cambio de Grupos en Módulos", y "Retiros/Soft Deletes".
-- =========================================================================

-- 1. Permisos Base
INSERT INTO roles (nombre) VALUES ('Administrador'), ('Docente'), ('Estudiante');

-- 2. Tiempos (Anual y Mensual)
INSERT INTO periodos_lectivos (nombre, fecha_inicio, fecha_fin) 
VALUES ('Periodo 2026-I', '2026-02-01', '2026-06-30');

INSERT INTO modulos (nombre, periodo_id, fecha_inicio, fecha_fin) 
VALUES 
    ('Módulo Abril', 1, '2026-04-01', '2026-04-30'),
    ('Módulo Mayo',  1, '2026-05-01', '2026-05-31');

-- 3. Infraestructura
INSERT INTO sedes (nombre, direccion) VALUES ('Campus Norte', 'Av. Central 123');
INSERT INTO aulas (nombre, capacidad) VALUES ('Aula 101', 30), ('Lab Sistemas', 25);
INSERT INTO sede_aula (sede_id, aula_id) VALUES (1, 1), (1, 2);

INSERT INTO horarios (dia_semana, hora_inicio, hora_fin) 
VALUES 
    ('Lunes', '08:00:00', '10:00:00'),
    ('Jueves', '10:00:00', '12:00:00');

-- 4. Plan de Estudios (Dos carreras para la simulacion)
INSERT INTO carreras (nombre, total_creditos) VALUES 
    ('Ingeniería de Sistemas', 160), 
    ('Administración de Empresas', 140);

INSERT INTO materias (nombre, creditos) 
VALUES 
    ('Programación Básica', 4), -- ID 1 (Sistemas)
    ('Matemáticas I', 4),       -- ID 2 (Compartida)
    ('Bases de Datos I', 3),    -- ID 3 (Sistemas)
    ('Contabilidad Básica', 3); -- ID 4 (Admin)

-- Malla curricular
INSERT INTO carrera_materia (carrera_id, materia_id, semestre_o_nivel) 
VALUES (1, 1, 1), (1, 2, 1), (1, 3, 2), -- Sistemas
       (2, 4, 1), (2, 2, 1);            -- Admin (Mate 1 es transversal)

INSERT INTO materia_prerrequisito (materia_id, prerrequisito_id) VALUES (3, 1);

-- 5. Insertando Personas (Dispara Trigger de usuarios)
INSERT INTO personas (id, nombres, apellido_paterno, apellido_materno, cedula_identidad, correo, telefono_1)
VALUES
    (1, 'Ana', 'Gómez', 'Pérez', '111111', 'ana@escuela.com', '555-0001'),        
    (2, 'Carlos', 'López', 'Ruiz', '222222', 'carlos@escuela.com', '555-0002'),   
    (3, 'Roberto', 'Martínez', 'Lima', '999999', 'profe@escuela.com', '555-9000'),
    -- Casos de Borde (Laura "Estudiante/Docente" y David "Doble Carrera")
    (4, 'Laura', 'Castro', 'Díaz', '444444', 'laura@escuela.com', '555-4000'),
    (5, 'David', 'Torres', 'Mora', '555555', 'david@escuela.com', '555-5000');

-- Otorngando Rol Docente a Roberto y a Laura (Laura ya tiene su rol de estudiante gracias al trigger, así que tendrá ambos!).
INSERT INTO usuario_rol (usuario_id, rol_id) VALUES (3, 2), (4, 2); 

-- 6. Matrícula Universitaria (SITUACIÓN DOBLE CARRERA)
INSERT INTO estudiante_carrera (estudiante_id, carrera_id) 
VALUES 
    (1, 1), -- Ana: Sistemas
    (2, 1), -- Carlos: Sistemas
    (4, 1), -- Laura: Sistemas
    (5, 1), -- David: Sistemas
    (5, 2); -- SITUACIÓN: David ingresa simultáneamente a Administración

-- 7. Oferta Académica (Abriendo Clases en diferentes Módulos para rotación)
INSERT INTO grupos (id, nombre, modulo_id, cupo_maximo) 
VALUES 
    (1, 'Prog. Básica (G1) - Abril', 1, 30), 
    (2, 'Bases Datos (G1) - Abril',  1, 20), 
    (3, 'Contabilidad (G1) - Abril', 1, 30), 
    (4, 'Prog. Básica (G2) - Mayo',  2, 30); -- Un nuevo grupo para el siguiente módulo

INSERT INTO grupo_materia (grupo_id, materia_id) VALUES (1, 1), (2, 3), (3, 4), (4, 1);

-- 8. Asignación de Docentes (SITUACIÓN ESTUDIANTE TRABAJANDO DE DOCENTE)
INSERT INTO docente_grupo (docente_id, grupo_id) 
VALUES 
    (3, 1), (3, 2), -- Roberto enseña en G1 y G2
    (4, 3),         -- SITUACIÓN: Laura (Estudiante de Sistemas) enseña Contabilidad a los de Administración.
    (3, 4);         -- Roberto dicta el nuevo grupo en Mayo

-- 9. INSCRIPCIÓN A GRUPOS (SITUACIÓN CAMBIO DE GRUPO Y RETIROS)
INSERT INTO estudiante_grupo (id, estudiante_id, grupo_id, estado_inscripcion) 
VALUES 
    (1, 1, 1, 'Aprobado'), -- Ana aprobó Prog. Basica en Abril
    (2, 2, 1, 'Retirado'), -- SITUACIÓN: Carlos abandonó el grupo de Abril a la mitad (Retiro Soft Delete)
    (3, 5, 3, 'Cursando'); -- David cursa Contabilidad (De su segunda carrera)

-- SITUACIÓN: Carlos vuelve en Mayo para cursar Prog. Básica porque se retiró en Abril.
-- Su asistencia en Abril queda en el sistema intacta bajo el ID 2, pero crea una nueva bajo ID 4.
INSERT INTO estudiante_grupo (id, estudiante_id, grupo_id, estado_inscripcion) 
VALUES (4, 2, 4, 'Cursando');

-- 10. Evaluaciones y Notas (Ana)
INSERT INTO esquema_evaluacion (id, grupo_id, nombre_corte, porcentaje) VALUES (1, 1, 'Nota Final 100%', 100.00);
INSERT INTO calificaciones (estudiante_grupo_id, esquema_id, nota) VALUES (1, 1, 4.5);

-- 11. Asistencias Variadas (Probando el histórico)
INSERT INTO asistencias (estudiante_grupo_id, fecha, estado) 
VALUES 
    (1, '2026-04-06', 'Presente'), -- Asistencia de Ana
    (2, '2026-04-06', 'Ausente'),  -- Asistencia de Carlos (antes de retirarse)
    (4, '2026-05-02', 'Presente'); -- Asistencia NUEVA de Carlos en Mayo.

-- 12. Consolidación de Historial (Kárdex)
-- Solo a Ana se le sube la nota final al Kárdex porque Carlos se retiró.
INSERT INTO historial_academico (estudiante_id, materia_id, nota_final, estado)
VALUES (1, 1, 4.5, 'Aprobada');

-- =================================================================================
-- PRUEBA DE REGLAS EXTRAS (Borrado de un docente desactivado)
-- Roberto deja de trabajar. Hacemos "Soft Delete" Inactivo en vez de CASCADE
-- =================================================================================
UPDATE personas SET estado = 'Inactivo' WHERE id = 3; 

-- NOTA: Si intentas `DELETE FROM personas WHERE id = 3;`, el ON DELETE RESTRICT fallará,
-- protegiendo así toda la historia (notas, clases pasadas) frente a malas decisiones de administradores.

-- =================================================================================
-- SINCRONIZACIÓN DE SECUENCIAS (Post-Seed)
-- Para evitar errores de clave duplicada cuando se insertan nuevos registros
-- =================================================================================
SELECT setval('personas_id_seq', COALESCE((SELECT MAX(id)+1 FROM personas), 1), false);
SELECT setval('grupos_id_seq', COALESCE((SELECT MAX(id)+1 FROM grupos), 1), false);
SELECT setval('estudiante_grupo_id_seq', COALESCE((SELECT MAX(id)+1 FROM estudiante_grupo), 1), false);
SELECT setval('esquema_evaluacion_id_seq', COALESCE((SELECT MAX(id)+1 FROM esquema_evaluacion), 1), false);
SELECT setval('roles_id_seq', COALESCE((SELECT MAX(id)+1 FROM roles), 1), false);


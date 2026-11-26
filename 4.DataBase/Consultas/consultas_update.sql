-- =====================================================================
-- consultas_update.sql  |  Actualizaciones de ejemplo - SIGA
-- Todas filtran por id (compatible con "safe updates" de Workbench) y
-- afectan solo a los datos de prueba (ids >= 4).
-- =====================================================================
USE bd_sistema_aprendices;

-- ---------- usuarios ----------
-- Cambiar teléfono
UPDATE usuarios SET telefono = '3159998877' WHERE id = 7;
-- Reactivar un usuario
UPDATE usuarios SET estado = 'ACTIVO' WHERE id = 7;
-- Corregir correo y tipo de documento
UPDATE usuarios SET email = 'laura.gomez.r@sena.edu.co', tipo_documento = 'CE' WHERE id = 4;

-- ---------- instructores ----------
UPDATE instructores
SET telefono = '3205550000', especialidad = 'Ingeniería de software y bases de datos'
WHERE id = 4;

-- ---------- competencias ----------
-- Ajustar horas y descripción
UPDATE competencias
SET horas = 150, descripcion = 'Construcción de APIs REST, seguridad y consumo de servicios'
WHERE id = 6;

-- ---------- fichas ----------
-- Cambiar instructor líder
UPDATE fichas SET instructor_lider_id = 4 WHERE id = 5;
-- Finalizar una ficha
UPDATE fichas SET estado = 'FINALIZADA' WHERE id = 6;
-- Cambiar jornada
UPDATE fichas SET jornada = 'DIURNA' WHERE id = 5;

-- ---------- aprendices ----------
-- Retirar a un aprendiz y luego reintegrarlo
UPDATE aprendices SET estado = 'RETIRADO' WHERE id = 12;
UPDATE aprendices SET estado = 'ACTIVO'   WHERE id = 12;
-- Marcar como egresados a los de una ficha (por lista de ids)
UPDATE aprendices SET estado = 'EGRESADO' WHERE id IN (10, 11);
-- Trasladar un aprendiz a otra ficha (el 12 no tiene evaluaciones, así no se descuadran)
UPDATE aprendices SET ficha_id = 5 WHERE id = 12;
-- Actualizar contacto
UPDATE aprendices SET telefono = '3112223344', email = 'valentina.rojas.d@correo.com' WHERE id = 4;

-- ---------- evaluaciones ----------
-- Corregir una calificación y su observación
UPDATE evaluaciones
SET calificacion = 3.2, observaciones = 'Calificación corregida tras revisión'
WHERE id = 7;
-- Subir 0.2 a varias evaluaciones sin pasar de 5.0
UPDATE evaluaciones SET calificacion = LEAST(calificacion + 0.2, 5.0) WHERE id IN (11, 15);
-- Reasignar el instructor evaluador
UPDATE evaluaciones SET instructor_id = 6 WHERE id = 13;
-- Cambiar la fecha
UPDATE evaluaciones SET fecha = '2026-11-12' WHERE id = 14;

-- Actualización con JOIN: observación automática a las evaluaciones no aprobadas de la ficha 5
UPDATE evaluaciones e
JOIN aprendices a ON a.id = e.aprendiz_id
SET e.observaciones = CONCAT(IFNULL(e.observaciones, ''), ' [Plan de mejoramiento asignado]')
WHERE e.id IN (11) AND a.ficha_id = 5 AND e.calificacion < 3.0;

-- =====================================================================
-- consultas_delete.sql  |  Eliminaciones - SIGA
-- Por las llaves foráneas se borra primero lo "hijo" y luego lo "padre":
--   evaluaciones -> aprendices -> ficha_competencia -> fichas
--   -> competencias / instructores / usuarios
-- Si intentas borrar un padre con hijos, MySQL responde error 1451.
-- =====================================================================
USE bd_sistema_aprendices;

-- ============ 1. ELIMINACIONES PUNTUALES ============
-- Una evaluación
DELETE FROM evaluaciones WHERE id = 15;

-- Un aprendiz sin evaluaciones (el 12 no tiene ninguna)
DELETE FROM aprendices WHERE id = 12;

-- Quitar una competencia de una ficha (solo la relación)
DELETE FROM ficha_competencia WHERE ficha_id = 6 AND competencia_id = 9;
-- (las evaluaciones ya registradas con esa competencia se conservan como histórico)
-- DELETE FROM competencias WHERE id = 9;   -- falla si tiene evaluaciones (error 1451)

-- Un usuario
DELETE FROM usuarios WHERE id = 7;

-- Borrar un aprendiz CON evaluaciones: primero las evaluaciones
DELETE FROM evaluaciones WHERE aprendiz_id = 11;
DELETE FROM aprendices   WHERE id = 11;

-- Borrar todas las evaluaciones no aprobadas de la ficha 5
DELETE e FROM evaluaciones e
JOIN aprendices a ON a.id = e.aprendiz_id
WHERE a.ficha_id = 5 AND e.calificacion < 3.0 AND e.id IN (11);

-- ============ 2. LIMPIEZA TOTAL DE LOS DATOS DE PRUEBA (ids 4 en adelante) ============
-- Está comentada para no ejecutarse por accidente. Para usarla, elimina los marcadores de comentario de bloque que la rodean.
/*
DELETE FROM evaluaciones      WHERE id IN (4,5,6,7,8,9,10,11,12,13,14,15);
DELETE FROM aprendices        WHERE id IN (4,5,6,7,8,9,10,11,12);
DELETE FROM ficha_competencia WHERE ficha_id IN (4,5,6);
DELETE FROM fichas            WHERE id IN (4,5,6);
DELETE FROM competencias      WHERE id IN (4,5,6,7,8,9);
DELETE FROM instructores      WHERE id IN (4,5,6);
DELETE FROM usuarios          WHERE id IN (4,5,6,7,8);
*/

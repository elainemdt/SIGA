-- ==========================================================
-- SIGA - CRUD Y CONSULTAS
-- Requiere haber ejecutado antes bd_sistema_aprendices.sql
-- (MySQL 8.0.16 o superior).
--
-- PARTE 1 (CRUD): se ejecuta completa, de arriba abajo. Crea
--   registros de prueba, los consulta, los modifica y al final
--   los borra, así que la BD queda igual que antes.
-- PARTE 2 (CONSULTAS): selecciona UNA consulta y presiona
--   Ctrl+Enter.
-- ==========================================================

USE bd_sistema_aprendices;

-- ==========================================================
-- PARTE 1. CRUD
-- ==========================================================

SET SQL_SAFE_UPDATES = 0;

-- CREATE ----------

INSERT INTO usuarios (nombres, apellidos, correo, tipo_documento, numero_documento, telefono, estado)
VALUES ('Sebastián Andres', 'Aguirre Londoño', 'sebastian.aguirre@gmail.com', 'CC', '1090123456', '3151234567', 'ACTIVO');

INSERT INTO instructores (tipo_documento, numero_documento, nombres, apellidos, correo, telefono, especialidad, estado)
VALUES ('CC', '71234567', 'Mauricio', 'Duque Arango', 'mauricio.duque@gmail.com', '3169876543', 'Redes y seguridad', 'ACTIVO');

INSERT INTO competencias (codigo, nombre, descripcion, duracion_horas, estado)
VALUES ('220501099', 'Documentar el sistema', 'Manuales técnicos y de usuario.', 80, 'ACTIVA');

INSERT INTO fichas (numero_ficha, programa, fecha_inicio, fecha_fin, jornada, estado, instructor_lider_id)
VALUES ('3150099', 'Análisis y Desarrollo de Software', '2026-12-01', '2028-06-01', 'DIURNA', 'ACTIVA',
        (SELECT id FROM instructores WHERE numero_documento = '71234567'));

INSERT INTO ficha_competencia (ficha_id, competencia_id)
VALUES ((SELECT id FROM fichas WHERE numero_ficha = '3150099'),
        (SELECT id FROM competencias WHERE codigo = '220501099'));

INSERT INTO aprendices (tipo_documento, numero_documento, nombres, apellidos, correo, telefono, fecha_nacimiento, estado, ficha_id)
VALUES ('CC', '1090999001', 'Kevin', 'Rojas Parra', 'kevin.rojas@gmail.com', '3187654321', '2004-05-20', 'ACTIVO',
        (SELECT id FROM fichas WHERE numero_ficha = '3150099'));

INSERT INTO evaluaciones (aprendiz_id, competencia_id, instructor_id, calificacion, observaciones, fecha)
VALUES ((SELECT id FROM aprendices   WHERE numero_documento = '1090999001'),
        (SELECT id FROM competencias WHERE codigo = '220501099'),
        (SELECT id FROM instructores WHERE numero_documento = '71234567'),
        3.5, 'Documentación aceptable.', CURDATE());

-- ---------- READ ----------

SELECT * FROM usuarios     WHERE correo = 'sebastian.aguirre@gmail.com';
SELECT * FROM instructores WHERE numero_documento = '71234567';
SELECT * FROM competencias WHERE codigo = '220501099';
SELECT * FROM fichas       WHERE numero_ficha = '3150099';
SELECT * FROM aprendices   WHERE numero_documento = '1090999001';

SELECT e.* FROM evaluaciones e
JOIN aprendices a ON a.id = e.aprendiz_id
WHERE a.numero_documento = '1090999001';

-- UPDATE ----------

UPDATE usuarios     SET telefono = '3159998877', estado = 'INACTIVO'  WHERE correo = 'sebastian.aguirre@gmail.com';
UPDATE instructores SET especialidad = 'Seguridad informática'        WHERE numero_documento = '71234567';
UPDATE competencias SET duracion_horas = 100                          WHERE codigo = '220501099';
UPDATE fichas       SET jornada = 'MIXTA'                             WHERE numero_ficha = '3150099';
UPDATE aprendices   SET telefono = '3170001122'                       WHERE numero_documento = '1090999001';

UPDATE evaluaciones
SET calificacion = 4.2, observaciones = 'Documentación mejorada.'
WHERE aprendiz_id = (SELECT id FROM aprendices WHERE numero_documento = '1090999001');

-- Verificar el cambio
SELECT a.numero_documento, e.calificacion, e.resultado
FROM evaluaciones e JOIN aprendices a ON a.id = e.aprendiz_id
WHERE a.numero_documento = '1090999001';

-- DELETE ----------

DELETE FROM evaluaciones
WHERE aprendiz_id = (SELECT id FROM aprendices WHERE numero_documento = '1090999001');

DELETE FROM aprendices WHERE numero_documento = '1090999001';

DELETE FROM ficha_competencia
WHERE ficha_id = (SELECT id FROM fichas WHERE numero_ficha = '3150099');

DELETE FROM fichas        WHERE numero_ficha = '3150099';
DELETE FROM competencias  WHERE codigo = '220501099';
DELETE FROM instructores  WHERE numero_documento = '71234567';
DELETE FROM usuarios      WHERE correo = 'sebastian.aguirre@gmail.com';

SET SQL_SAFE_UPDATES = 1;

-- ---------- Errores esperados (descomenta SOLO una línea cada vez) ----------

-- Correo repetido en instructores (UNIQUE):
-- INSERT INTO instructores (tipo_documento, numero_documento, nombres, apellidos, correo, estado)
-- VALUES ('CC', '99999999', 'Prueba', 'Duplicado', 'jorge.ocampo@gmail.com', 'ACTIVO');

-- Nota fuera de rango (CHECK 0.0 a 5.0):
-- UPDATE evaluaciones SET calificacion = 5.5 WHERE id = 1;

-- Borrar una ficha con aprendices (FK RESTRICT, error 1451):
-- DELETE FROM fichas WHERE numero_ficha = '3150001';


-- ==========================================================
-- PARTE 2. CONSULTAS (SELECT)
-- ==========================================================

-- 1. Resumen general (como /api/dashboard/resumen)
--    Esperado: 2 usuarios, 4 aprendices (3 activos), 2 instructores,
--              2 fichas, 3 competencias, 5 evaluaciones, promedio 3.82,
--              4 aprobadas y 1 no aprobada.
SELECT
    (SELECT COUNT(*) FROM usuarios)                               AS usuarios,
    (SELECT COUNT(*) FROM aprendices)                             AS aprendices,
    (SELECT COUNT(*) FROM aprendices WHERE estado = 'ACTIVO')     AS activos,
    (SELECT COUNT(*) FROM instructores)                           AS instructores,
    (SELECT COUNT(*) FROM fichas)                                 AS fichas,
    (SELECT COUNT(*) FROM competencias)                           AS competencias,
    (SELECT COUNT(*) FROM evaluaciones)                           AS evaluaciones,
    (SELECT ROUND(AVG(calificacion), 2) FROM evaluaciones)        AS promedio,
    (SELECT COUNT(*) FROM evaluaciones WHERE calificacion >= 3.0) AS aprobadas,
    (SELECT COUNT(*) FROM evaluaciones WHERE calificacion <  3.0) AS no_aprobadas;

-- 2. Aprendices con su ficha e instructor líder
SELECT CONCAT(a.nombres, ' ', a.apellidos) AS aprendiz,
       a.numero_documento, a.correo, a.estado,
       f.numero_ficha AS ficha,
       CONCAT(i.nombres, ' ', i.apellidos) AS instructor_lider
FROM aprendices a
JOIN fichas f       ON f.id = a.ficha_id
JOIN instructores i ON i.id = f.instructor_lider_id
ORDER BY f.numero_ficha, a.apellidos;

-- 3. Cantidad de aprendices por ficha (como /aprendices-por-ficha)
--    Esperado: 3150001 → 2, 3150002 → 2
SELECT f.numero_ficha, f.programa, COUNT(a.id) AS total_aprendices
FROM fichas f
LEFT JOIN aprendices a ON a.ficha_id = f.id
GROUP BY f.id, f.numero_ficha, f.programa
ORDER BY f.numero_ficha;

-- 4. Promedio de notas por ficha (como /promedio-por-ficha)
--    Esperado: 3150001 → 3.87, 3150002 → 3.75
SELECT f.numero_ficha, COUNT(e.id) AS evaluaciones, ROUND(AVG(e.calificacion), 2) AS promedio
FROM fichas f
LEFT JOIN aprendices a   ON a.ficha_id = f.id
LEFT JOIN evaluaciones e ON e.aprendiz_id = a.id
GROUP BY f.id, f.numero_ficha
ORDER BY f.numero_ficha;

-- 5. Promedio por aprendiz
SELECT CONCAT(a.nombres, ' ', a.apellidos) AS aprendiz,
       ROUND(AVG(e.calificacion), 2) AS promedio
FROM aprendices a
JOIN evaluaciones e ON e.aprendiz_id = a.id
GROUP BY a.id, a.nombres, a.apellidos
ORDER BY promedio DESC;

-- 6. Evaluaciones con todo el detalle 
SELECT e.id, e.fecha,
       CONCAT(a.nombres, ' ', a.apellidos) AS aprendiz,
       c.codigo, c.nombre AS competencia,
       CONCAT(i.nombres, ' ', i.apellidos) AS instructor,
       e.calificacion, e.resultado
FROM evaluaciones e
JOIN aprendices a   ON a.id = e.aprendiz_id
JOIN competencias c ON c.id = e.competencia_id
JOIN instructores i ON i.id = e.instructor_id
ORDER BY e.fecha DESC;

-- 7. Evaluaciones NO aprobadas (nota menor a 3.0)
--    Esperado: Daniela Sofia Ospina Rendón con 2.7
SELECT CONCAT(a.nombres, ' ', a.apellidos) AS aprendiz,
       c.nombre AS competencia, e.calificacion, e.observaciones
FROM evaluaciones e
JOIN aprendices a   ON a.id = e.aprendiz_id
JOIN competencias c ON c.id = e.competencia_id
WHERE e.calificacion < 3.0;

-- 8. Aprendices ACTIVOS con competencias de su ficha aún SIN evaluar
--    Esperado: 4 filas (Santiago: 1; Daniela: 2; Maria Alejandra: 1)
SELECT CONCAT(a.nombres, ' ', a.apellidos) AS aprendiz,
       f.numero_ficha AS ficha, c.codigo, c.nombre AS competencia_pendiente
FROM aprendices a
JOIN fichas f             ON f.id = a.ficha_id
JOIN ficha_competencia fc ON fc.ficha_id = f.id
JOIN competencias c       ON c.id = fc.competencia_id
LEFT JOIN evaluaciones e  ON e.aprendiz_id = a.id AND e.competencia_id = c.id
WHERE a.estado = 'ACTIVO' AND e.id IS NULL
ORDER BY aprendiz, c.codigo;

-- 9. Competencias de cada ficha
SELECT f.numero_ficha,
       COUNT(c.id) AS competencias,
       GROUP_CONCAT(c.codigo ORDER BY c.codigo SEPARATOR ', ') AS codigos
FROM fichas f
LEFT JOIN ficha_competencia fc ON fc.ficha_id = f.id
LEFT JOIN competencias c       ON c.id = fc.competencia_id
GROUP BY f.id, f.numero_ficha;

-- 10. Evaluaciones registradas por cada instructor
--     Esperado: Jorge Enrique → 3, Luciana Isabel → 2
SELECT CONCAT(i.nombres, ' ', i.apellidos) AS instructor,
       COUNT(e.id) AS evaluaciones
FROM instructores i
LEFT JOIN evaluaciones e ON e.instructor_id = i.id
GROUP BY i.id, i.nombres, i.apellidos;

-- 11. Buscar un aprendiz por nombre, apellido, documento o correo
SELECT id, numero_documento, CONCAT(nombres, ' ', apellidos) AS aprendiz, correo, estado
FROM aprendices
WHERE nombres          LIKE '%gil%'
   OR apellidos        LIKE '%gil%'
   OR numero_documento LIKE '%gil%'
   OR correo           LIKE '%gil%';

-- 12. Verificar que todos los correos sean @gmail.com (debe devolver 0 filas)
SELECT 'usuarios' AS tabla, correo FROM usuarios WHERE correo NOT LIKE '%@gmail.com'
UNION ALL
SELECT 'instructores', correo FROM instructores WHERE correo NOT LIKE '%@gmail.com'
UNION ALL
SELECT 'aprendices', correo FROM aprendices WHERE correo NOT LIKE '%@gmail.com';

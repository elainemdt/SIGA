-- =====================================================================
-- consultas_select.sql  |  Consultas de lectura - SIGA
-- =====================================================================
USE bd_sistema_aprendices;

-- ============ 1. LISTADOS BÁSICOS ============
SELECT * FROM usuarios;
SELECT * FROM instructores;
SELECT * FROM competencias;
SELECT * FROM fichas;
SELECT * FROM ficha_competencia;
SELECT * FROM aprendices;
SELECT * FROM evaluaciones;

-- ============ 2. FILTROS ============
-- Usuarios activos
SELECT id, nombres, apellidos, email FROM usuarios WHERE estado = 'ACTIVO';

-- Aprendices por estado
SELECT id, documento, nombres, apellidos FROM aprendices WHERE estado = 'RETIRADO';

-- Fichas activas de jornada diurna
SELECT id, numero, programa FROM fichas WHERE estado = 'ACTIVA' AND jornada = 'DIURNA';

-- Competencias de más de 100 horas, de mayor a menor
SELECT codigo, nombre, horas FROM competencias WHERE horas > 100 ORDER BY horas DESC;

-- Evaluaciones en un rango de fechas
SELECT id, aprendiz_id, competencia_id, calificacion, fecha
FROM evaluaciones
WHERE fecha BETWEEN '2026-10-01' AND '2026-10-31'
ORDER BY fecha;

-- Búsqueda por texto (nombre o apellido que contenga "ra")
SELECT id, nombres, apellidos FROM aprendices
WHERE nombres LIKE '%ra%' OR apellidos LIKE '%ra%';

-- ============ 3. JOINS ============
-- Fichas con su instructor líder
SELECT f.numero, f.programa, f.jornada, f.estado,
       CONCAT(i.nombres, ' ', i.apellidos) AS instructor_lider
FROM fichas f
JOIN instructores i ON i.id = f.instructor_lider_id
ORDER BY f.numero;

-- Competencias asignadas a cada ficha
SELECT f.numero AS ficha, c.codigo, c.nombre, c.horas
FROM ficha_competencia fc
JOIN fichas f        ON f.id = fc.ficha_id
JOIN competencias c  ON c.id = fc.competencia_id
ORDER BY f.numero, c.codigo;

-- Aprendices con su ficha y programa
SELECT a.id, a.documento, CONCAT(a.nombres, ' ', a.apellidos) AS aprendiz,
       a.estado, f.numero AS ficha, f.programa
FROM aprendices a
JOIN fichas f ON f.id = a.ficha_id
ORDER BY f.numero, a.apellidos;

-- Evaluaciones con todos los detalles
SELECT e.id, e.fecha,
       CONCAT(a.nombres, ' ', a.apellidos)  AS aprendiz,
       f.numero                             AS ficha,
       c.codigo                             AS competencia,
       CONCAT(i.nombres, ' ', i.apellidos)  AS evaluador,
       e.calificacion,
       CASE WHEN e.calificacion >= 3.0 THEN 'APROBADO' ELSE 'NO APROBADO' END AS resultado,
       e.observaciones
FROM evaluaciones e
JOIN aprendices a    ON a.id = e.aprendiz_id
JOIN fichas f        ON f.id = a.ficha_id
JOIN competencias c  ON c.id = e.competencia_id
JOIN instructores i  ON i.id = e.instructor_id
ORDER BY e.fecha DESC, e.id DESC;

-- ============ 4. AGREGACIONES (equivalen al dashboard) ============
-- Totales generales
SELECT
  (SELECT COUNT(*) FROM usuarios)      AS total_usuarios,
  (SELECT COUNT(*) FROM aprendices)    AS total_aprendices,
  (SELECT COUNT(*) FROM instructores)  AS total_instructores,
  (SELECT COUNT(*) FROM fichas)        AS total_fichas,
  (SELECT COUNT(*) FROM competencias)  AS total_competencias,
  (SELECT COUNT(*) FROM evaluaciones)  AS total_evaluaciones,
  (SELECT ROUND(AVG(calificacion), 2) FROM evaluaciones)                    AS promedio_general,
  (SELECT COUNT(*) FROM evaluaciones WHERE calificacion >= 3.0)             AS aprobadas,
  (SELECT COUNT(*) FROM evaluaciones WHERE calificacion <  3.0)             AS no_aprobadas;

-- Aprendices por ficha (incluye fichas sin aprendices)
SELECT f.numero, f.programa, COUNT(a.id) AS total_aprendices
FROM fichas f
LEFT JOIN aprendices a ON a.ficha_id = f.id
GROUP BY f.numero, f.programa
ORDER BY f.numero;

-- Promedio de calificaciones por ficha (incluye fichas sin evaluaciones)
SELECT f.numero, f.programa,
       ROUND(IFNULL(AVG(e.calificacion), 0), 2) AS promedio,
       COUNT(e.id)                              AS total_evaluaciones
FROM fichas f
LEFT JOIN aprendices a   ON a.ficha_id = f.id
LEFT JOIN evaluaciones e ON e.aprendiz_id = a.id
GROUP BY f.numero, f.programa
ORDER BY f.numero;

-- Últimas 5 evaluaciones
SELECT * FROM evaluaciones ORDER BY fecha DESC, id DESC LIMIT 5;

-- Aprendices por estado
SELECT estado, COUNT(*) AS total FROM aprendices GROUP BY estado;

-- Promedio por competencia
SELECT c.codigo, c.nombre, ROUND(AVG(e.calificacion), 2) AS promedio, COUNT(*) AS evaluaciones
FROM evaluaciones e
JOIN competencias c ON c.id = e.competencia_id
GROUP BY c.id, c.codigo, c.nombre
ORDER BY promedio DESC;

-- Promedio por aprendiz (ranking)
SELECT a.id, CONCAT(a.nombres, ' ', a.apellidos) AS aprendiz,
       ROUND(AVG(e.calificacion), 2) AS promedio, COUNT(*) AS evaluaciones
FROM evaluaciones e
JOIN aprendices a ON a.id = e.aprendiz_id
GROUP BY a.id, a.nombres, a.apellidos
ORDER BY promedio DESC;

-- Evaluaciones realizadas por instructor
SELECT CONCAT(i.nombres, ' ', i.apellidos) AS instructor,
       COUNT(e.id) AS evaluaciones, ROUND(AVG(e.calificacion), 2) AS promedio_asignado
FROM instructores i
LEFT JOIN evaluaciones e ON e.instructor_id = i.id
GROUP BY i.id, i.nombres, i.apellidos
ORDER BY evaluaciones DESC;

-- Nota máxima y mínima por ficha
SELECT f.numero, MAX(e.calificacion) AS nota_maxima, MIN(e.calificacion) AS nota_minima
FROM evaluaciones e
JOIN aprendices a ON a.id = e.aprendiz_id
JOIN fichas f     ON f.id = a.ficha_id
GROUP BY f.numero;

-- Competencias con promedio menor a 3.5 (HAVING)
SELECT c.codigo, c.nombre, ROUND(AVG(e.calificacion), 2) AS promedio
FROM evaluaciones e
JOIN competencias c ON c.id = e.competencia_id
GROUP BY c.id, c.codigo, c.nombre
HAVING AVG(e.calificacion) < 3.5;

-- ============ 5. SUBCONSULTAS / CONTROL ============
-- Aprendices que aún no tienen evaluaciones
SELECT a.id, CONCAT(a.nombres, ' ', a.apellidos) AS aprendiz, a.estado
FROM aprendices a
WHERE NOT EXISTS (SELECT 1 FROM evaluaciones e WHERE e.aprendiz_id = a.id);

-- Competencias que no están asignadas a ninguna ficha
SELECT c.id, c.codigo, c.nombre
FROM competencias c
WHERE c.id NOT IN (SELECT competencia_id FROM ficha_competencia);

-- Fichas sin aprendices
SELECT f.id, f.numero FROM fichas f
WHERE NOT EXISTS (SELECT 1 FROM aprendices a WHERE a.ficha_id = f.id);

-- Aprendices con promedio superior al promedio general
SELECT a.id, CONCAT(a.nombres, ' ', a.apellidos) AS aprendiz, ROUND(AVG(e.calificacion), 2) AS promedio
FROM aprendices a
JOIN evaluaciones e ON e.aprendiz_id = a.id
GROUP BY a.id, a.nombres, a.apellidos
HAVING AVG(e.calificacion) > (SELECT AVG(calificacion) FROM evaluaciones);

-- Aprendices con alguna evaluación NO aprobada
SELECT DISTINCT a.id, CONCAT(a.nombres, ' ', a.apellidos) AS aprendiz
FROM aprendices a
JOIN evaluaciones e ON e.aprendiz_id = a.id
WHERE e.calificacion < 3.0;

-- Verificación de integridad: evaluaciones cuya competencia NO pertenece a la ficha del aprendiz
SELECT e.id, e.aprendiz_id, e.competencia_id
FROM evaluaciones e
JOIN aprendices a ON a.id = e.aprendiz_id
WHERE NOT EXISTS (
    SELECT 1 FROM ficha_competencia fc
    WHERE fc.ficha_id = a.ficha_id AND fc.competencia_id = e.competencia_id
);

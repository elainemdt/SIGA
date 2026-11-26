-- =====================================================================
-- consultas_insert.sql  |  Datos de prueba - SIGA (bd_sistema_aprendices)
-- Los IDs empiezan en 4 (se dejan libres 1, 2 y 3).
-- Orden obligatorio por las llaves foráneas:
--   usuarios, instructores, competencias -> fichas -> ficha_competencia
--   -> aprendices -> evaluaciones
-- Ejecutar UNA sola vez (si se repite fallará por IDs/únicos duplicados;
-- para repetirlo, corre antes la limpieza de consultas_delete.sql).
-- =====================================================================
USE bd_sistema_aprendices;

-- ---------- usuarios ----------
INSERT INTO usuarios (id, nombres, apellidos, email, tipo_documento, numero_documento, telefono, estado) VALUES
(4, 'Laura',         'Gómez Rincón',  'laura.gomez@sena.edu.co',    'CC',        '1010101004', '3101000004', 'ACTIVO'),
(5, 'Carlos Andrés', 'Pérez Duarte',  'carlos.perez@sena.edu.co',   'CC',        '1010101005', '3101000005', 'ACTIVO'),
(6, 'María Fernanda','Ruiz Salcedo',  'maria.ruiz@sena.edu.co',     'CE',        '1010101006', '3101000006', 'ACTIVO'),
(7, 'Julián',        'Torres Vega',   'julian.torres@sena.edu.co',  'CC',        '1010101007', NULL,         'INACTIVO'),
(8, 'Sofía',         'Herrera Mora',  'sofia.herrera@sena.edu.co',  'PASAPORTE', 'AB1234567',  '3101000008', 'ACTIVO');

-- ---------- instructores ----------
INSERT INTO instructores (id, documento, nombres, apellidos, email, telefono, especialidad) VALUES
(4, '79010004', 'Andrés Felipe', 'Castaño Ríos',  'andres.castano@sena.edu.co', '3202000004', 'Desarrollo de software'),
(5, '79010005', 'Diana Marcela', 'Ospina Latorre','diana.ospina@sena.edu.co',   '3202000005', 'Contabilidad y finanzas'),
(6, '79010006', 'Jorge Iván',    'Salazar Nieto', 'jorge.salazar@sena.edu.co',  '3202000006', 'Talento humano');

-- ---------- competencias ----------
INSERT INTO competencias (id, codigo, nombre, descripcion, horas) VALUES
(4, 'COMP-004', 'Programación orientada a objetos',       'Diseño e implementación de clases, herencia y polimorfismo', 120),
(5, 'COMP-005', 'Modelado de bases de datos',             'Diseño de modelos entidad-relación y normalización',         100),
(6, 'COMP-006', 'Desarrollo de servicios web',            'Construcción de APIs REST y consumo de servicios',           140),
(7, 'COMP-007', 'Registro contable de operaciones',       'Registro de hechos económicos en libros contables',           90),
(8, 'COMP-008', 'Liquidación de nómina',                  'Cálculo de salarios, deducciones y prestaciones',             80),
(9, 'COMP-009', 'Gestión del talento humano',             'Selección, vinculación y desarrollo del personal',            70);

-- ---------- fichas ----------
INSERT INTO fichas (id, numero, programa, jornada, estado, instructor_lider_id) VALUES
(4, '3100004', 'Análisis y Desarrollo de Software',               'DIURNA',   'ACTIVA', 4),
(5, '3100005', 'Contabilización de Operaciones Comerciales',      'NOCTURNA', 'ACTIVA', 5),
(6, '3100006', 'Gestión del Talento Humano',                      'MIXTA',    'ACTIVA', 6);

-- ---------- ficha_competencia ----------
INSERT INTO ficha_competencia (ficha_id, competencia_id) VALUES
(4, 4), (4, 5), (4, 6),
(5, 7), (5, 8),
(6, 8), (6, 9);

-- ---------- aprendices ----------
INSERT INTO aprendices (id, documento, nombres, apellidos, email, telefono, estado, ficha_id) VALUES
(4,  '1000000004', 'Valentina', 'Rojas Díaz',     'valentina.rojas@correo.com',  '3003000004', 'ACTIVO',   4),
(5,  '1000000005', 'Mateo',     'Ramírez Cruz',   'mateo.ramirez@correo.com',    '3003000005', 'ACTIVO',   4),
(6,  '1000000006', 'Isabela',   'Moreno Gil',     'isabela.moreno@correo.com',   NULL,         'RETIRADO', 4),
(7,  '1000000007', 'Santiago',  'Vargas León',    'santiago.vargas@correo.com',  '3003000007', 'ACTIVO',   5),
(8,  '1000000008', 'Camila',    'Suárez Prieto',  'camila.suarez@correo.com',    '3003000008', 'ACTIVO',   5),
(9,  '1000000009', 'Daniel',    'Ortiz Mejía',    'daniel.ortiz@correo.com',     '3003000009', 'EGRESADO', 5),
(10, '1000000010', 'Luciana',   'Castro Parra',   'luciana.castro@correo.com',   '3003000010', 'ACTIVO',   6),
(11, '1000000011', 'Sebastián', 'Mendoza Arias',  'sebastian.mendoza@correo.com','3003000011', 'ACTIVO',   6),
(12, '1000000012', 'Gabriela',  'Peña Londoño',   'gabriela.pena@correo.com',    '3003000012', 'ACTIVO',   6);

-- ---------- evaluaciones ----------
-- Respetan las reglas de la API: aprendiz ACTIVO, competencia de su ficha,
-- una evaluación por aprendiz+competencia, nota 0.0-5.0, fecha no futura.
-- (aprendiz 12 queda sin evaluaciones a propósito, para probar reportes)
INSERT INTO evaluaciones (id, aprendiz_id, competencia_id, instructor_id, calificacion, observaciones, fecha) VALUES
(4,  4,  4, 4, 4.5, 'Excelente dominio de herencia y polimorfismo',  '2026-09-15'),
(5,  4,  5, 4, 3.8, 'Buen modelo, falta profundizar en normalización','2026-09-22'),
(6,  4,  6, 4, 4.2, 'API REST bien estructurada',                    '2026-10-06'),
(7,  5,  4, 4, 2.8, 'Debe reforzar conceptos de POO',                '2026-09-15'),
(8,  5,  5, 4, 3.0, 'Aprobó en el límite',                           '2026-09-22'),
(9,  7,  7, 5, 4.0, 'Registros contables correctos',                 '2026-10-10'),
(10, 7,  8, 5, 3.5, NULL,                                            '2026-10-20'),
(11, 8,  7, 5, 2.5, 'Errores en partida doble, requiere plan de mejora','2026-10-10'),
(12, 8,  8, 5, 4.8, 'Liquidación impecable',                         '2026-10-20'),
(13, 10, 8, 6, 3.9, NULL,                                            '2026-11-03'),
(14, 10, 9, 6, 4.4, 'Muy buena participación',                       '2026-11-10'),
(15, 11, 9, 6, 2.9, 'No alcanzó el mínimo, repetir actividad',       '2026-11-10');

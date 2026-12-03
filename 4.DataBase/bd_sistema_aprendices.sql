-- ==========================================
-- BASE DE DATOS: SISTEMA INTEGRAL DE APRENDICES (SIGA)
-- ==========================================

drop database bd_sistema_aprendices;

CREATE DATABASE IF NOT EXISTS bd_sistema_aprendices
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE bd_sistema_aprendices;

-- ==========================================
-- 1. TABLA USUARIOS            (model.Usuario)
-- ==========================================

CREATE TABLE IF NOT EXISTS usuarios (
    id               BIGINT AUTO_INCREMENT PRIMARY KEY,
    nombres          VARCHAR(100) NOT NULL,
    apellidos        VARCHAR(100) NOT NULL,
    correo            VARCHAR(120) NOT NULL,
    tipo_documento   ENUM('CC','TI','CE','PPT','PA','RC','OTRO','PASAPORTE') NOT NULL,
    numero_documento VARCHAR(20)  NOT NULL,
    telefono         VARCHAR(20)  NULL,
    estado           ENUM('ACTIVO','INACTIVO') NOT NULL DEFAULT 'ACTIVO',

    CONSTRAINT uq_usuarios_correo     UNIQUE (correo),
    CONSTRAINT uq_usuarios_documento UNIQUE (numero_documento)
) ENGINE=InnoDB;

-- ==========================================
-- 2. TABLA INSTRUCTORES        (model.Instructor)
-- ==========================================

CREATE TABLE IF NOT EXISTS instructores (
    id               BIGINT AUTO_INCREMENT PRIMARY KEY,
    numero_documento VARCHAR(10) NOT NULL,
    nombres          VARCHAR(100) NOT NULL,
    apellidos        VARCHAR(100) NOT NULL,
    correo           VARCHAR(120) NOT NULL,
    telefono         VARCHAR(10) NOT NULL,
    especialidad     VARCHAR(120) NOT NULL,
    estado           ENUM('ACTIVO','INACTIVO') NOT NULL DEFAULT 'ACTIVO',

    CONSTRAINT uq_instructores_documento UNIQUE (numero_documento),
    CONSTRAINT uq_instructores_correo UNIQUE (correo),
    CONSTRAINT chk_instructores_documento CHECK (numero_documento REGEXP '^[0-9]{6,10}$'),
    CONSTRAINT chk_instructores_telefono CHECK (telefono REGEXP '^[0-9]{7,10}$'),
    CONSTRAINT chk_instructores_especialidad CHECK (TRIM(especialidad) <> '')
) ENGINE=InnoDB;
-- ==========================================
-- 3. TABLA FICHAS              (model.Ficha)
--    Se crea después de instructores porque
--    referencia al instructor líder.
-- ==========================================

CREATE TABLE IF NOT EXISTS fichas (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    numero_ficha            VARCHAR(20)  NOT NULL,
    programa            VARCHAR(150) NOT NULL,
    fecha_inicio        DATE         NOT NULL,
    fecha_fin           DATE         NOT NULL,
    jornada             ENUM('DIURNA','NOCTURNA','MIXTA') NOT NULL,
    estado              ENUM('ACTIVA','FINALIZADA') NOT NULL DEFAULT 'ACTIVA',
    instructor_lider_id BIGINT       NOT NULL,

    CONSTRAINT uq_fichas_numero UNIQUE (numero_ficha),
    CONSTRAINT chk_fichas_fechas CHECK (fecha_fin >= fecha_inicio),

    CONSTRAINT fk_fichas_instructor
        FOREIGN KEY (instructor_lider_id)
        REFERENCES instructores(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ==========================================
-- 4. TABLA APRENDICES          (model.Aprendiz)
-- ==========================================

CREATE TABLE IF NOT EXISTS aprendices (
    id               BIGINT AUTO_INCREMENT PRIMARY KEY,
    tipo_documento   ENUM('CC','TI','CE','PPT','PA','RC','OTRO','PASAPORTE') NOT NULL DEFAULT 'CC',
    numero_documento        VARCHAR(20)  NOT NULL,
    nombres          VARCHAR(100) NOT NULL,
    apellidos        VARCHAR(100) NOT NULL,
    correo            VARCHAR(120) NOT NULL,
    telefono         VARCHAR(20)  NULL,
    fecha_nacimiento DATE         NOT NULL,
    estado           ENUM('ACTIVO','RETIRADO','EGRESADO') NOT NULL DEFAULT 'ACTIVO',
    ficha_id         BIGINT       NOT NULL,

    CONSTRAINT uq_aprendices_documento UNIQUE (numero_documento),
    CONSTRAINT uq_aprendices_correo   UNIQUE (correo),

    CONSTRAINT fk_aprendices_ficha
        FOREIGN KEY (ficha_id)
        REFERENCES fichas(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ==========================================
-- 5. TABLA COMPETENCIAS        (model.Competencia)
-- ==========================================

CREATE TABLE IF NOT EXISTS competencias (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    codigo      VARCHAR(30)  NOT NULL,
    nombre      VARCHAR(200) NOT NULL,
    descripcion VARCHAR(500) NOT NULL,
    duracion_horas       INT          NOT NULL,
    estado      ENUM('ACTIVA','INACTIVA') NOT NULL DEFAULT 'ACTIVA',

    CONSTRAINT uq_competencias_codigo UNIQUE (codigo),
    CONSTRAINT chk_competencias_horas CHECK (duracion_horas > 0)
) ENGINE=InnoDB;

-- ==========================================
-- 6. TABLA FICHA_COMPETENCIA   (tabla intermedia N:M)
--    Borrar una ficha elimina sus filas aquí (CASCADE).
--    Borrar una competencia asignada a una ficha se BLOQUEA
--    (RESTRICT), igual que la validación del backend.
-- ==========================================

CREATE TABLE IF NOT EXISTS ficha_competencia (
    ficha_id       BIGINT NOT NULL,
    competencia_id BIGINT NOT NULL,

    PRIMARY KEY (ficha_id, competencia_id),
    INDEX idx_fc_competencia (competencia_id),

    CONSTRAINT fk_fc_ficha
        FOREIGN KEY (ficha_id)
        REFERENCES fichas(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT fk_fc_competencia
        FOREIGN KEY (competencia_id)
        REFERENCES competencias(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ==========================================
-- 7. TABLA EVALUACIONES        (model.Evaluacion)
--    Escala 0.0 a 5.0. Un aprendiz solo puede tener
--    una evaluación por competencia (regla del back).
--    "resultado" es una columna calculada (nota >= 3.0
--    aprueba, igual que el Dashboard del back); no la
--    maneja el back, solo sirve para consultas SQL.
-- ==========================================

CREATE TABLE IF NOT EXISTS evaluaciones (
    id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    aprendiz_id    BIGINT        NOT NULL,
    competencia_id BIGINT        NOT NULL,
    instructor_id  BIGINT        NOT NULL,
    calificacion   DECIMAL(2,1)  NOT NULL,
    observaciones  VARCHAR(500)  NULL,
    fecha          DATE          NOT NULL,
    resultado      VARCHAR(12)
        GENERATED ALWAYS AS (IF(calificacion >= 3.0, 'Aprobado', 'No aprobado')) VIRTUAL,

    CONSTRAINT uq_evaluacion_aprendiz_competencia UNIQUE (aprendiz_id, competencia_id),
    CONSTRAINT chk_evaluaciones_nota CHECK (calificacion >= 0.0 AND calificacion <= 5.0),

    CONSTRAINT fk_evaluaciones_aprendiz
        FOREIGN KEY (aprendiz_id)
        REFERENCES aprendices(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT fk_evaluaciones_competencia
        FOREIGN KEY (competencia_id)
        REFERENCES competencias(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT fk_evaluaciones_instructor
        FOREIGN KEY (instructor_id)
        REFERENCES instructores(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ==========================================
-- DATOS DE PRUEBA 
-- Resumen: 2 usuarios, 2 instructores, 3 competencias, 2 fichas,
--          4 aprendices (1 retirado) y 5 evaluaciones.
-- ==========================================

-- 1. REGISTRO DE USUARIOS
INSERT IGNORE INTO usuarios
(id, nombres, apellidos, correo, tipo_documento, numero_documento, telefono, estado)
VALUES
(1, 'Mariana Isabel', 'Escobar Villa', 'mariana.escobar@gmail.com', 'CC', '1093456781', '3114567801', 'ACTIVO'),
(2, 'Julián Andres', 'Restrepo Arias', 'julian.restrepo@gmail.com', 'CC', '1093456782', '3114567802', 'INACTIVO');

-- 2. REGISTRO DE INSTRUCTORES
INSERT IGNORE INTO instructores
(id, numero_documento, nombres, apellidos, correo, telefono, especialidad, estado)
VALUES
(1, '10098765', 'Jorge Enrique', 'Ocampo Restrepo', 'jorge.ocampo@gmail.com', '3126543201', 'Desarrollo de software', 'ACTIVO'),
(2, '42012345', 'Luciana Isabel', 'Giraldo Marín', 'luciana.giraldo@gmail.com', '3126543202', 'Bases de datos', 'ACTIVO');


-- 3. REGISTRO DE COMPETENCIAS
INSERT IGNORE INTO competencias
(id, codigo, nombre, descripcion, duracion_horas, estado)
VALUES
(1, '220501007', 'Levantar los requisitos del sistema', 'Recolección y análisis de requisitos del cliente.', 160, 'ACTIVA'),
(2, '220501019', 'Diseñar el modelo de datos relacional', 'Modelado entidad-relación y normalización.', 200, 'ACTIVA'),
(3, '220501031', 'Fundamentos de Ciberseguridad', 'Protección de datos, redes y sistemas informáticos.', 300, 'ACTIVA');


-- 4. REGISTRO DE FICHAS
INSERT IGNORE INTO fichas
(id, numero_ficha, programa, fecha_inicio, fecha_fin, jornada, estado, instructor_lider_id)
VALUES
(1, '3150001', 'Análisis y Desarrollo de Software', '2026-02-09', '2027-08-09', 'DIURNA', 'ACTIVA', 1),
(2, '3150002', 'Ciberseguridad', '2026-03-02', '2027-09-02', 'NOCTURNA', 'ACTIVA', 2);


-- 5. RELACIÓN ENTRE FICHAS Y COMPETENCIAS
INSERT IGNORE INTO ficha_competencia
(ficha_id, competencia_id)
VALUES
(1, 1),
(1, 2),
(1, 3),
(2, 1),
(2, 2);


-- 6. REGISTRO DE APRENDICES
INSERT IGNORE INTO aprendices
(id, tipo_documento, numero_documento, nombres, apellidos, correo, telefono, fecha_nacimiento, estado, ficha_id)
VALUES
(1, 'CC', '1088001001', 'Santiago Andres', 'Henao Cardona', 'santiago.henao@gmail.com', '3201230001', '2001-04-12', 'ACTIVO', 1),
(2, 'CC', '1088001002', 'Daniela Sofia', 'Ospina Rendón', 'daniela.ospina@gmail.com', '3201230002', '2002-09-30', 'ACTIVO', 1),
(3, 'CC', '1088002001', 'Maria Alejandra', 'Giraldo Cano', 'maria.giraldo@gmail.com', '3201230003', '2003-01-25', 'ACTIVO', 2),
(4, 'CC', '1088002002', 'Esteban José', 'Tabares Gil', 'esteban.tabares@gmail.com', '3201230004', '1999-06-21', 'RETIRADO', 2);


-- 7. REGISTRO DE EVALUACIONES
INSERT IGNORE INTO evaluaciones
(aprendiz_id, competencia_id, instructor_id, calificacion, observaciones, fecha)
VALUES
(1, 2, 1, 4.6, 'Diseña correctamente las relaciones de datos.', '2026-06-15'),
(2, 1, 1, 2.7, 'Presenta dificultades al identificar requisitos.', '2026-04-20'),
(3, 2, 2, 4.0, 'Elabora modelos de datos correctamente.', '2026-07-20'),
(4, 1, 2, 3.5, 'Identifica los requisitos principales del sistema.', '2026-05-18'),
(1, 3, 1, 4.3, 'Aplica buenas prácticas de seguridad informática.', '2026-08-10');

-- ==========================================
-- FIN DE LOS DATOS DE PRUEBA
-- ==========================================
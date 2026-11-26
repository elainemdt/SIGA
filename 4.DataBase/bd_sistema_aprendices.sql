-- Script de creación de la base de datos del Sistema Integral de Gestión de Aprendices

CREATE DATABASE IF NOT EXISTS bd_sistema_aprendices
  CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE bd_sistema_aprendices;

CREATE TABLE IF NOT EXISTS usuarios (
  id               BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
  nombres          VARCHAR(100) NOT NULL,
  apellidos        VARCHAR(100) NOT NULL,
  email            VARCHAR(120) NOT NULL UNIQUE,
  tipo_documento   VARCHAR(20)  NOT NULL,
  numero_documento VARCHAR(20)  NOT NULL UNIQUE,
  telefono         VARCHAR(20),
  estado           VARCHAR(20)  NOT NULL DEFAULT 'ACTIVO'
);

CREATE TABLE IF NOT EXISTS instructores (
  id           BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
  documento    VARCHAR(20)  NOT NULL UNIQUE,
  nombres      VARCHAR(100) NOT NULL,
  apellidos    VARCHAR(100) NOT NULL,
  email        VARCHAR(120) NOT NULL,
  telefono     VARCHAR(20),
  especialidad VARCHAR(120)
);

CREATE TABLE IF NOT EXISTS competencias (
  id          BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
  codigo      VARCHAR(30)  NOT NULL UNIQUE,
  nombre      VARCHAR(200) NOT NULL,
  descripcion VARCHAR(500),
  horas       INT          NOT NULL
);

CREATE TABLE IF NOT EXISTS fichas (
  id                  BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
  numero              VARCHAR(20)  NOT NULL UNIQUE,
  programa            VARCHAR(150) NOT NULL,
  jornada             VARCHAR(20)  NOT NULL,
  estado              VARCHAR(20)  NOT NULL DEFAULT 'ACTIVA',
  instructor_lider_id BIGINT       NOT NULL,
  FOREIGN KEY (instructor_lider_id) REFERENCES instructores(id)
);

CREATE TABLE IF NOT EXISTS ficha_competencia (
  ficha_id       BIGINT NOT NULL,
  competencia_id BIGINT NOT NULL,
  PRIMARY KEY (ficha_id, competencia_id),
  FOREIGN KEY (ficha_id)       REFERENCES fichas(id),
  FOREIGN KEY (competencia_id) REFERENCES competencias(id)
);

CREATE TABLE IF NOT EXISTS aprendices (
  id        BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
  documento VARCHAR(20)  NOT NULL UNIQUE,
  nombres   VARCHAR(100) NOT NULL,
  apellidos VARCHAR(100) NOT NULL,
  email     VARCHAR(120) NOT NULL,
  telefono  VARCHAR(20),
  estado    VARCHAR(20)  NOT NULL DEFAULT 'ACTIVO',
  ficha_id  BIGINT       NOT NULL,
  FOREIGN KEY (ficha_id) REFERENCES fichas(id)
);

CREATE TABLE IF NOT EXISTS evaluaciones (
  id             BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
  aprendiz_id    BIGINT       NOT NULL,
  competencia_id BIGINT       NOT NULL,
  instructor_id  BIGINT       NOT NULL,
  calificacion   DECIMAL(2,1) NOT NULL,
  observaciones  VARCHAR(500),
  fecha          DATE         NOT NULL,
  FOREIGN KEY (aprendiz_id)    REFERENCES aprendices(id),
  FOREIGN KEY (competencia_id) REFERENCES competencias(id),
  FOREIGN KEY (instructor_id)  REFERENCES instructores(id)
);

select * from aprendices;

select * from usuarios;




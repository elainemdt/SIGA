package com.sena.sistema_aprendices.model;

/**
 * Tipos de documento: CC Cédula de ciudadanía, TI Tarjeta de identidad, CE Cédula de extranjería,
 * PPT Permiso por Protección Temporal, PA Pasaporte, RC Registro civil, OTRO cualquier otro.
 * PASAPORTE se conserva solo para no romper registros antiguos de usuarios guardados antes del cambio a PA.
 */
public enum TipoDocumento { CC, TI, CE, PPT, PA, RC, PEP, CD, SC, OTRO, PASAPORTE }

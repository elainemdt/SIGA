package com.sena.sistema_aprendices.dto;

public record ResumenEvaluaciones(
        long totalEvaluaciones,
        double promedioGeneral,
        long evaluacionesAprobadas,
        long evaluacionesNoAprobadas
) {
}

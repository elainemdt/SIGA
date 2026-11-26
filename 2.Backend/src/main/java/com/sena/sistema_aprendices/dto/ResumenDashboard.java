package com.sena.sistema_aprendices.dto;

public record ResumenDashboard(
        long totalUsuarios,
        long totalAprendices,
        long totalInstructores,
        long totalFichas,
        long totalCompetencias,
        long totalEvaluaciones,
        double promedioGeneral,
        long evaluacionesAprobadas,
        long evaluacionesNoAprobadas) {
}

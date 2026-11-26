package com.sena.sistema_aprendices.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDate;

public record EvaluacionRequest(
        @NotNull(message = "El aprendiz es obligatorio") Long aprendizId,
        @NotNull(message = "La competencia es obligatoria") Long competenciaId,
        @NotNull(message = "El instructor es obligatorio") Long instructorId,
        @NotNull(message = "La calificación es obligatoria")
        @DecimalMin(value = "0.0", message = "La calificación mínima es 0.0")
        @DecimalMax(value = "5.0", message = "La calificación máxima es 5.0") BigDecimal calificacion,
        @Size(max = 500, message = "Las observaciones admiten máximo 500 caracteres") String observaciones,
        LocalDate fecha) {
}

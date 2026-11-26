package com.sena.sistema_aprendices.dto;

import com.sena.sistema_aprendices.model.EstadoFicha;
import com.sena.sistema_aprendices.model.Jornada;
import jakarta.validation.constraints.*;

import java.util.Set;

public record FichaRequest(
        @NotBlank(message = "El número de ficha es obligatorio") @Size(max = 20, message = "El número admite máximo 20 caracteres") String numero,
        @NotBlank(message = "El programa es obligatorio") @Size(max = 150, message = "El programa admite máximo 150 caracteres") String programa,
        @NotNull(message = "La jornada es obligatoria (DIURNA, NOCTURNA o MIXTA)") Jornada jornada,
        EstadoFicha estado,
        @NotNull(message = "El instructor líder es obligatorio") Long instructorId,
        Set<Long> competenciaIds) {
}

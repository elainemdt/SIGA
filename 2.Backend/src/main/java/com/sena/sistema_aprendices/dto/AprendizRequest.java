package com.sena.sistema_aprendices.dto;

import com.sena.sistema_aprendices.model.EstadoAprendiz;
import com.sena.sistema_aprendices.model.TipoDocumento;
import jakarta.validation.constraints.*;

import java.time.LocalDate;

public record AprendizRequest(
        @NotNull(message = "El tipo de documento es obligatorio (CC, TI, CE, PPT, PA, RC u OTRO)") TipoDocumento tipoDocumento,
        @NotBlank(message = "El documento es obligatorio")
        @Size(max = 20, message = "El documento admite máximo 20 caracteres") String numeroDocumento,
        @NotBlank(message = "Los nombres son obligatorios")
        @Size(max = 100, message = "Los nombres admiten máximo 100 caracteres") String nombres,
        @NotBlank(message = "Los apellidos son obligatorios")
        @Size(max = 100, message = "Los apellidos admiten máximo 100 caracteres") String apellidos,
        @NotBlank(message = "El correo es obligatorio")
        @Email(message = "El correo no tiene un formato válido")
        @Size(max = 120, message = "El correo admite máximo 120 caracteres") String correo,
        @Size(max = 20, message = "El teléfono admite máximo 20 caracteres") String telefono,
        @NotNull(message = "La fecha de nacimiento es obligatoria")
        @Past(message = "La fecha de nacimiento debe ser anterior a hoy") LocalDate fechaNacimiento,
        EstadoAprendiz estado,
        @NotNull(message = "La ficha es obligatoria") Long fichaId) {
}

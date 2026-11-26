package com.sena.sistema_aprendices.dto;

import com.sena.sistema_aprendices.model.EstadoAprendiz;
import jakarta.validation.constraints.*;

public record AprendizRequest(
        @NotBlank(message = "El documento es obligatorio")
        @Size(max = 20, message = "El documento admite máximo 20 caracteres") String documento,
        @NotBlank(message = "Los nombres son obligatorios")
        @Size(max = 100, message = "Los nombres admiten máximo 100 caracteres") String nombres,
        @NotBlank(message = "Los apellidos son obligatorios")
        @Size(max = 100, message = "Los apellidos admiten máximo 100 caracteres") String apellidos,
        @NotBlank(message = "El correo es obligatorio")
        @Email(message = "El correo no tiene un formato válido")
        @Size(max = 120, message = "El correo admite máximo 120 caracteres") String email,
        @Size(max = 20, message = "El teléfono admite máximo 20 caracteres") String telefono,
        EstadoAprendiz estado,
        @NotNull(message = "La ficha es obligatoria") Long fichaId) {
}

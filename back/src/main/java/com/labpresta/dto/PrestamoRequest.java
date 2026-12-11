package com.labpresta.dto;

import jakarta.validation.constraints.NotNull;

/**
 * Datos para registrar un préstamo (HU07).
 */
public record PrestamoRequest(
    @NotNull(message = "El estudiante es obligatorio") Long estudianteId,
    @NotNull(message = "El equipo es obligatorio") Long equipoId
) {
}

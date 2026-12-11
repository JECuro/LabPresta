package com.labpresta.dto;

/**
 * Indicadores del panel resumen (HU12).
 */
public record ResumenPanel(
    long totalEquipos,
    long unidadesDisponibles,
    long prestamosActivos,
    long prestamosVencidos
) {
}

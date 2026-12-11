package com.labpresta.exception;

/**
 * Se lanza cuando una operación incumple una regla de negocio (RN01 a RN08).
 * Se responde con HTTP 422.
 */
public class ReglaNegocioException extends RuntimeException {

    public ReglaNegocioException(String mensaje) {
        super(mensaje);
    }
}

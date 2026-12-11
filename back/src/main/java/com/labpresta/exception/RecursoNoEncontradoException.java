package com.labpresta.exception;

/**
 * Se lanza cuando un recurso solicitado no existe. Se responde con HTTP 404.
 */
public class RecursoNoEncontradoException extends RuntimeException {

    public RecursoNoEncontradoException(String mensaje) {
        super(mensaje);
    }
}

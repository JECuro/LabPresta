/**
 * Manejador de error vacío para las suscripciones HTTP.
 * El errorInterceptor ya mostró el mensaje al usuario; esto evita que Angular
 * vuelva a registrar el mismo error como "no capturado" en la consola.
 */
export const ignorarError = (): void => undefined;

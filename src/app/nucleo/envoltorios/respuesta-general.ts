/** Formato común de las respuestas de la API. */
export interface RespuestaGeneral<T> {
  operacionExitosa: boolean;
  mensaje: string;
  errores: string[];
  resultado: T | null;
}

import { HttpErrorResponse } from '@angular/common/http';
import { RespuestaGeneral } from '../envoltorios/respuesta-general';

/** Formato de los errores que devuelve la API. */
interface Problema extends Partial<RespuestaGeneral<never>> {
  detail?: string;
  errors?: Record<string, string[]>;
  totalActual?: number;
}

/**
 * Error de la API con su estado HTTP, los mensajes por campo y, si cambió la tarifa, el total
 * actual.
 */
export class ErrorApi extends Error {
  constructor(
    mensaje: string,
    readonly estado = 0,
    readonly campos: Record<string, string[]> = {},
    readonly totalActual?: number,
  ) {
    super(mensaje);
  }

  /** Crea el error a partir de una respuesta HTTP. El estado 0 indica que no hubo conexión. */
  static desde(error: HttpErrorResponse): ErrorApi {
    const problema: Problema = error.error ?? {};
    const mensaje =
      error.status === 0
        ? 'No se pudo conectar con el servidor. Comprueba la conexión e intenta de nuevo.'
        : problema.mensaje ||
          problema.detail ||
          'No se pudo completar la operación. Intenta de nuevo.';
    return new ErrorApi(mensaje, error.status, problema.errors, problema.totalActual);
  }
}

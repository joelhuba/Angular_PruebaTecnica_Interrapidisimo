import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { RespuestaGeneral } from '../envoltorios/respuesta-general';
import { ErrorApi } from '../excepciones/error-api';

/** Indica si una URL pertenece a la API de la aplicación. */
export function esPeticionApi(url: string): boolean {
  return url.startsWith(environment.api + '/');
}

/**
 * Obtiene el resultado de la respuesta común de la API.
 *
 * @throws ErrorApi si la operación no fue exitosa o no incluye un resultado.
 */
function extraer<T>(respuesta: RespuestaGeneral<T>): T {
  if (!respuesta.operacionExitosa || respuesta.resultado == null) {
    throw new ErrorApi(respuesta.mensaje || 'El servidor no devolvió un resultado.');
  }
  return respuesta.resultado;
}

/** Cliente HTTP de la API. Agrega la dirección base y devuelve solo el resultado. */
@Injectable({ providedIn: 'root' })
export class Api {
  private readonly http = inject(HttpClient);

  /** Realiza una petición GET a la ruta indicada. */
  get<T>(ruta: string): Observable<T> {
    return this.http.get<RespuestaGeneral<T>>(environment.api + '/' + ruta).pipe(map(extraer<T>));
  }

  /** Realiza una petición POST con los datos indicados. */
  post<T>(ruta: string, datos: unknown): Observable<T> {
    return this.http
      .post<RespuestaGeneral<T>>(environment.api + '/' + ruta, datos)
      .pipe(map(extraer<T>));
  }
}

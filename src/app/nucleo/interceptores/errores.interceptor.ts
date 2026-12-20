import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { esPeticionApi } from '../configuraciones/api';
import { ErrorApi } from '../excepciones/error-api';

/** Convierte los errores HTTP de la API en `ErrorApi`, con un mensaje apto para el usuario. */
export const erroresInterceptor: HttpInterceptorFn = (peticion, siguiente) => {
  if (!esPeticionApi(peticion.url)) return siguiente(peticion);
  return siguiente(peticion).pipe(
    catchError((error) =>
      throwError(() => (error instanceof HttpErrorResponse ? ErrorApi.desde(error) : error)),
    ),
  );
};

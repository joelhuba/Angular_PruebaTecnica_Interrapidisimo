import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { tap } from 'rxjs';
import { esPeticionApi } from '../../../nucleo/configuraciones/api';
import { SesionEstado } from '../sesion/sesion.estado';

/** Agrega el token JWT a las peticiones de la API y cierra la sesión si responde 401. */
export const tokenInterceptor: HttpInterceptorFn = (peticion, siguiente) => {
  if (!esPeticionApi(peticion.url) || peticion.url.endsWith('/autenticacion/login')) {
    return siguiente(peticion);
  }
  const sesion = inject(SesionEstado);
  const token = sesion.tokenVigente();
  const solicitud = token
    ? peticion.clone({ setHeaders: { Authorization: 'Bearer ' + token } })
    : peticion;
  return siguiente(solicitud).pipe(
    tap({
      error: (error) => {
        // Una respuesta tardía de la sesión anterior no debe cerrar una sesión nueva.
        if (
          error instanceof HttpErrorResponse &&
          error.status === 401 &&
          sesion.tokenVigente() === token
        ) {
          sesion.cerrar(true);
        }
      },
    }),
  );
};

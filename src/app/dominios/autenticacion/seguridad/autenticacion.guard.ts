import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SesionEstado } from '../sesion/sesion.estado';

/**
 * Permite el acceso con una sesión vigente. Si no la hay, redirige al inicio de sesión y recuerda
 * la página solicitada.
 */
export const autenticacionGuard: CanActivateFn = (_, estado) =>
  inject(SesionEstado).tokenVigente()
    ? true
    : inject(Router).createUrlTree(['/inicio-sesion'], { queryParams: { volver: estado.url } });

/** Impide volver al inicio de sesión cuando ya existe una sesión vigente. */
export const invitadoGuard: CanActivateFn = () =>
  inject(SesionEstado).tokenVigente() ? inject(Router).parseUrl('/envios/registro') : true;

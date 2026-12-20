import { Routes } from '@angular/router';
import { invitadoGuard } from './seguridad/autenticacion.guard';

/** Rutas de autenticación, disponibles solo sin una sesión vigente. */
export const RUTAS_AUTENTICACION: Routes = [
  {
    path: '',
    title: 'Iniciar sesión · Inter Rapidísimo',
    canActivate: [invitadoGuard],
    loadComponent: () => import('./inicio-sesion/inicio-sesion').then((m) => m.InicioSesion),
  },
];

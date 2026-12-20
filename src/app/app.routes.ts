import { Routes } from '@angular/router';
import { autenticacionGuard } from './dominios/autenticacion/seguridad/autenticacion.guard';

/** Rutas principales. Todas, excepto el inicio de sesión, requieren una sesión vigente. */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'envios/registro' },
  {
    path: 'inicio-sesion',
    loadChildren: () =>
      import('./dominios/autenticacion/autenticacion.routes').then((m) => m.RUTAS_AUTENTICACION),
  },
  {
    path: '',
    canActivateChild: [autenticacionGuard],
    loadComponent: () => import('./estructura/principal/principal').then((m) => m.Principal),
    children: [
      {
        path: 'envios',
        loadChildren: () => import('./dominios/envios/envios.routes').then((m) => m.RUTAS_ENVIOS),
      },
      {
        path: 'reportes',
        loadChildren: () =>
          import('./dominios/reportes/reportes.routes').then((m) => m.RUTAS_REPORTES),
      },
      {
        path: 'documentos',
        loadChildren: () =>
          import('./dominios/documentos/documentos.routes').then((m) => m.RUTAS_DOCUMENTOS),
      },
    ],
  },
  { path: '**', redirectTo: 'envios/registro' },
];

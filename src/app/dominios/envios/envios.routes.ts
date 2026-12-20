import { Routes } from '@angular/router';

/** Rutas para registrar un envío y ver su confirmación. */
export const RUTAS_ENVIOS: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'registro' },
  {
    path: 'registro',
    title: 'Nuevo envío · Inter Rapidísimo',
    loadComponent: () => import('./registro/registro-envio').then((m) => m.RegistroEnvio),
  },
  {
    path: 'resultado/:numeroRemesa',
    title: 'Envío registrado · Inter Rapidísimo',
    loadComponent: () =>
      import('./confirmacion/confirmacion-venta').then((m) => m.ConfirmacionVenta),
  },
];

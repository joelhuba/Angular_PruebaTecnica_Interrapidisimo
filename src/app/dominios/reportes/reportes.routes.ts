import { Routes } from '@angular/router';

/** Rutas de reportes. */
export const RUTAS_REPORTES: Routes = [
  {
    path: 'ventas',
    title: 'Reporte de ventas | Inter Rapidísimo',
    loadComponent: () => import('./ventas/reporte-ventas').then((m) => m.ReporteVentas),
  },
  { path: '', pathMatch: 'full', redirectTo: 'ventas' },
];

import { Routes } from '@angular/router';

/** Rutas para imprimir la guía y la factura de una remesa. */
export const RUTAS_DOCUMENTOS: Routes = [
  {
    path: 'guia/:numeroRemesa',
    title: 'Guía de envío | Inter Rapidísimo',
    data: { tipo: 'guia' },
    loadComponent: () => import('./impresion/vista-documento').then((m) => m.VistaDocumento),
  },
  {
    path: 'factura/:numeroRemesa',
    title: 'Factura de venta | Inter Rapidísimo',
    data: { tipo: 'factura' },
    loadComponent: () => import('./impresion/vista-documento').then((m) => m.VistaDocumento),
  },
];

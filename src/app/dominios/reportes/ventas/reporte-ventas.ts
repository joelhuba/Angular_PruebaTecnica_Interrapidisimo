import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icono } from '../../../compartido/componentes/icono/icono';
import { MonedaCop } from '../../../compartido/pipes/moneda-cop.pipe';
import { ReporteVentasEstado } from './reporte-ventas.estado';

/** Página con el reporte de ventas. */
@Component({
  selector: 'app-reporte-ventas',
  imports: [DatePipe, DecimalPipe, Icono, MonedaCop, RouterLink],
  providers: [ReporteVentasEstado],
  templateUrl: './reporte-ventas.html',
  styleUrl: './reporte-ventas.scss',
})
export class ReporteVentas {
  protected readonly reporte = inject(ReporteVentasEstado);
}

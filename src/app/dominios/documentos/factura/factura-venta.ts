import { DecimalPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { MonedaCop } from '../../../compartido/pipes/moneda-cop.pipe';
import { DatosPersona } from '../impresion/datos-persona';
import { Factura } from '../modelos/documento.modelo';

/** Contenido imprimible de la factura de venta. */
@Component({
  selector: 'app-factura-venta',
  imports: [DatosPersona, DecimalPipe, MonedaCop],
  templateUrl: './factura-venta.html',
  styleUrl: './factura-venta.scss',
})
export class FacturaVenta {
  readonly factura = input.required<Factura>();
}

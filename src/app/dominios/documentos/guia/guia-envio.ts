import { DecimalPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { MonedaCop } from '../../../compartido/pipes/moneda-cop.pipe';
import { DatosPersona } from '../impresion/datos-persona';
import { Guia } from '../modelos/documento.modelo';
import { CodigoBarras } from './codigo-barras';

/** Contenido imprimible de la guía de envío. */
@Component({
  selector: 'app-guia-envio',
  imports: [CodigoBarras, DatosPersona, DecimalPipe, MonedaCop],
  templateUrl: './guia-envio.html',
  styleUrl: './guia-envio.scss',
})
export class GuiaEnvio {
  readonly guia = input.required<Guia>();
}

import { Component, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Icono } from '../../../compartido/componentes/icono/icono';
import { MonedaCop } from '../../../compartido/pipes/moneda-cop.pipe';
import { RegistroEnvioEstado } from '../registro/registro-envio.estado';

/** Resumen con el desglose del valor del envío. */
@Component({
  selector: 'app-resumen-liquidacion',
  imports: [DecimalPipe, MonedaCop, Icono],
  templateUrl: './resumen-liquidacion.html',
  styleUrl: './resumen-liquidacion.scss',
})
export class ResumenLiquidacion {
  protected readonly estado = inject(RegistroEnvioEstado);
}

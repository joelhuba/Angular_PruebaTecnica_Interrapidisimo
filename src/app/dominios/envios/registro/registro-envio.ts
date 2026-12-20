import { Component, ElementRef, inject } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { Icono } from '../../../compartido/componentes/icono/icono';
import { DatosPaquete } from '../paquete/datos-paquete';
import { DatosParticipante } from '../participantes/datos-participante';
import { ResumenLiquidacion } from '../liquidacion/resumen-liquidacion';
import { RegistroEnvioEstado } from './registro-envio.estado';

/** Página para registrar un nuevo envío. */
@Component({
  selector: 'app-registro-envio',
  providers: [RegistroEnvioEstado],
  imports: [Icono, ReactiveFormsModule, DatosPaquete, DatosParticipante, ResumenLiquidacion],
  templateUrl: './registro-envio.html',
  styleUrl: './registro-envio.scss',
})
export class RegistroEnvio {
  protected readonly estado = inject(RegistroEnvioEstado);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly personas = [
    { clave: 'remitente', titulo: 'Remitente', icono: 'user-round', indicacion: 'Origen' },
    {
      clave: 'destinatario',
      titulo: 'Destinatario',
      icono: 'user-round-check',
      indicacion: 'Destino',
    },
  ] as const;

  /** Intenta registrar la venta y, si hay errores, lleva el foco al primer campo inválido. */
  confirmar() {
    this.estado.registrar();
    if (this.estado.formulario.invalid) {
      requestAnimationFrame(() =>
        this.elemento.nativeElement.querySelector<HTMLElement>('[aria-invalid=true]')?.focus(),
      );
    }
  }
}

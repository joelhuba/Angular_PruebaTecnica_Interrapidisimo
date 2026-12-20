import { Component, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { throwError } from 'rxjs';
import { Icono } from '../../../compartido/componentes/icono/icono';
import { MonedaCop } from '../../../compartido/pipes/moneda-cop.pipe';
import { EnvioApi } from '../acceso-datos/envio-api.servicio';

/** Página que confirma la venta y da acceso a sus documentos. */
@Component({
  selector: 'app-confirmacion-venta',
  imports: [RouterLink, Icono, MonedaCop],
  templateUrl: './confirmacion-venta.html',
  styleUrl: './confirmacion-venta.scss',
})
export class ConfirmacionVenta {
  private readonly api = inject(EnvioApi);
  protected readonly numero = Number(inject(ActivatedRoute).snapshot.paramMap.get('numeroRemesa'));

  /** Envío registrado, o un error si el número de la ruta no es válido. */
  protected readonly consulta = rxResource({
    stream: () =>
      Number.isSafeInteger(this.numero) && this.numero > 0
        ? this.api.consultar(this.numero)
        : throwError(() => new Error('Número de remesa no válido.')),
  });
}

import { inject, Injectable } from '@angular/core';
import { Api } from '../../../nucleo/configuraciones/api';
import { Venta } from '../modelos/venta.modelo';

/** Acceso a los reportes de la API. */
@Injectable({ providedIn: 'root' })
export class ReporteApi {
  private readonly api = inject(Api);

  /** Obtiene las ventas registradas, de la más reciente a la más antigua. */
  ventas() {
    return this.api.get<readonly Venta[]>('reportes/ventas');
  }
}

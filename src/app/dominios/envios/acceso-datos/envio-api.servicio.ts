import { inject, Injectable } from '@angular/core';
import { Api } from '../../../nucleo/configuraciones/api';
import { Ciudad } from '../modelos/ciudad.modelo';
import { Liquidacion } from '../modelos/liquidacion.modelo';
import { Paquete } from '../modelos/paquete.modelo';
import { ParametrosTarifarios } from '../modelos/parametro-tarifario.modelo';
import { EnvioRespuesta, RegistrarEnvioSolicitud } from './dtos/registro-envio';

/** Acceso a los servicios de envíos de la API. */
@Injectable({ providedIn: 'root' })
export class EnvioApi {
  private readonly api = inject(Api);

  /** Obtiene el catálogo de ciudades. */
  ciudades() {
    return this.api.get<Ciudad[]>('ciudades');
  }

  /** Obtiene las tarifas, los límites y los rangos vigentes. */
  parametros() {
    return this.api.get<ParametrosTarifarios>('parametros');
  }

  /** Calcula en el servidor el valor del envío, sin registrarlo. */
  cotizar(paquete: Paquete) {
    return this.api.post<Liquidacion>('envios/cotizar', paquete);
  }

  /** Registra la venta y obtiene su número de remesa. */
  registrar(venta: RegistrarEnvioSolicitud) {
    return this.api.post<EnvioRespuesta>('envios', venta);
  }

  /** Consulta un envío por su número de remesa. */
  consultar(remesa: number) {
    return this.api.get<EnvioRespuesta>('envios/' + remesa);
  }
}

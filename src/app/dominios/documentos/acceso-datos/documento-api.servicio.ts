import { inject, Injectable } from '@angular/core';
import { map, Observable, throwError } from 'rxjs';
import { Api } from '../../../nucleo/configuraciones/api';
import { Documento, Factura, Guia } from '../modelos/documento.modelo';

/** Acceso a los documentos imprimibles de un envío. */
@Injectable({ providedIn: 'root' })
export class DocumentoApi {
  private readonly api = inject(Api);

  /**
   * Obtiene la guía o la factura de una remesa.
   *
   * @param tipo Documento que se va a consultar.
   * @param remesa Número de remesa recibido en la ruta.
   * @returns El documento, o un error si el número no es válido.
   */
  consultar(tipo: Documento['tipo'], remesa: string): Observable<Documento> {
    if (!/^[1-9]\d*$/.test(remesa) || !Number.isSafeInteger(Number(remesa))) {
      return throwError(() => new Error('El número de remesa no es válido.'));
    }

    // La reimpresión siempre consulta la transacción original, incluso si las tarifas cambiaron.
    const ruta = `envios/${remesa}/${tipo}`;
    return tipo === 'guia'
      ? this.api.get<Guia>(ruta).pipe(map((datos) => ({ tipo, datos })))
      : this.api.get<Factura>(ruta).pipe(map((datos) => ({ tipo, datos })));
  }
}

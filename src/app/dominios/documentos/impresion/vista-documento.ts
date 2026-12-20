import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Icono } from '../../../compartido/componentes/icono/icono';
import { Marca } from '../../../compartido/componentes/marca/marca';
import { DocumentoApi } from '../acceso-datos/documento-api.servicio';
import { FacturaVenta } from '../factura/factura-venta';
import { GuiaEnvio } from '../guia/guia-envio';
import { Documento } from '../modelos/documento.modelo';

/** Página que consulta e imprime la guía o la factura de una remesa. */
@Component({
  selector: 'app-vista-documento',
  imports: [DatePipe, FacturaVenta, GuiaEnvio, Icono, Marca, RouterLink],
  templateUrl: './vista-documento.html',
  styleUrl: './vista-documento.scss',
})
export class VistaDocumento {
  private readonly api = inject(DocumentoApi);
  private readonly ruta = inject(ActivatedRoute);
  private readonly parametros = toSignal(this.ruta.paramMap, { requireSync: true });
  private readonly consulta = toSignal(this.ruta.queryParamMap, { requireSync: true });

  protected readonly tipo: Documento['tipo'] = this.ruta.snapshot.data['tipo'];

  /** Número de remesa tomado de la ruta. */
  protected readonly remesa = computed(() => this.parametros().get('numeroRemesa') ?? '');

  /** Indica si se llegó desde la confirmación de una venta. */
  protected readonly desdeVenta = computed(() => this.consulta().get('origen') === 'venta');

  /** Documento consultado. Se vuelve a solicitar si cambia la remesa. */
  protected readonly documento = rxResource({
    params: this.remesa,
    stream: ({ params }) => this.api.consultar(this.tipo, params),
  });

  /** Abre el diálogo de impresión del navegador. */
  protected imprimir() {
    window.print();
  }
}

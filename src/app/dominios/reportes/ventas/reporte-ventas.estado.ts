import { computed, inject, Injectable, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ReporteApi } from '../acceso-datos/reporte-api.servicio';

/** Quita tildes, mayúsculas y espacios sobrantes para comparar textos. */
function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}

/** Estado del reporte de ventas: consulta, búsqueda y paginación. */
@Injectable()
export class ReporteVentasEstado {
  private readonly api = inject(ReporteApi);
  private readonly porPagina = 10;
  private readonly paginaSolicitada = signal(1);

  /** Ventas consultadas a la API. */
  readonly ventas = rxResource({ stream: () => this.api.ventas(), defaultValue: [] });
  readonly busqueda = signal('');

  /** Ventas que coinciden con la búsqueda por remesa, ciudad o dirección. */
  private readonly filtradas = computed(() => {
    const ventas = this.ventas.error() ? [] : this.ventas.value();
    const consulta = normalizar(this.busqueda());
    if (!consulta) return ventas;

    return ventas.filter((venta) =>
      [
        venta.numeroRemesa.toString(),
        venta.ciudadOrigen,
        venta.direccionOrigen,
        venta.ciudadDestino,
        venta.direccionDestino,
      ].some((valor) => normalizar(valor).includes(consulta)),
    );
  });

  readonly cantidad = computed(() => this.filtradas().length);
  readonly paginas = computed(() => Math.max(1, Math.ceil(this.cantidad() / this.porPagina)));

  /** Página visible, ajustada al total de páginas disponibles. */
  readonly pagina = computed(() => Math.min(this.paginaSolicitada(), this.paginas()));
  readonly inicio = computed(() => (this.pagina() - 1) * this.porPagina);

  /** Ventas de la página visible. */
  readonly filas = computed(() =>
    this.filtradas().slice(this.inicio(), this.inicio() + this.porPagina),
  );

  /** Aplica el texto de búsqueda y vuelve a la primera página. */
  buscar(texto: string) {
    this.busqueda.set(texto);
    this.paginaSolicitada.set(1);
  }

  /** Cambia de página sin salir de los límites disponibles. */
  irAPagina(pagina: number) {
    this.paginaSolicitada.set(Math.max(1, Math.min(pagina, this.paginas())));
  }
}

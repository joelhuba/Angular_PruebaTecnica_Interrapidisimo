import { Pipe, PipeTransform } from '@angular/core';

const pesos = new Intl.NumberFormat('es-CO', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Da formato de pesos colombianos a un importe. */
@Pipe({ name: 'monedaCop' })
export class MonedaCop implements PipeTransform {
  /** Devuelve el importe con dos decimales, o un guion si no hay valor. */
  transform(valor: number | null | undefined): string {
    return valor == null ? '—' : '$' + pesos.format(valor);
  }
}

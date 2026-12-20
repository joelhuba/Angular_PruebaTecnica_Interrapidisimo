import { Component, computed, input } from '@angular/core';
import { codificarCode128 } from './code128';

// El lector necesita un espacio en blanco de 10 módulos a cada lado.
const MARGEN = 10;
const ALTO = 34;

/** Código de barras Code 128 de una remesa, dibujado en SVG. */
@Component({
  selector: 'app-codigo-barras',
  template: `
    <svg
      role="img"
      [attr.aria-label]="'Código de barras de la remesa ' + numero()"
      [attr.viewBox]="'0 0 ' + codigo().ancho + ' ${ALTO}'"
      [attr.width]="codigo().ancho * 2"
      shape-rendering="crispEdges"
    >
      <rect width="100%" height="100%" fill="#fff" />
      <path [attr.d]="codigo().barras" fill="#000" />
    </svg>
    <span>{{ numero() }}</span>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      break-inside: avoid;
    }
    svg {
      max-width: 100%;
      height: auto;
    }
    span {
      font-weight: 650;
      letter-spacing: 4px;
      margin-right: -4px;
    }
  `,
})
export class CodigoBarras {
  readonly numero = input.required<number>();

  /** Trazado de las barras y ancho total, incluidos los márgenes que necesita el lector. */
  protected readonly codigo = computed(() => {
    let x = MARGEN;
    let barras = '';
    codificarCode128(this.numero()).forEach((ancho, i) => {
      if (i % 2 === 0) barras += `M${x} 0h${ancho}v${ALTO}h-${ancho}z`;
      x += ancho;
    });
    return { barras, ancho: x + MARGEN };
  });
}

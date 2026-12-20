import { Component } from '@angular/core';

/** Logotipo y nombre de la empresa. */
@Component({
  selector: 'app-marca',
  template:
    '<img alt="" width="48" height="48" src="/iconos/marca.svg" /><span>Inter<br />Rapidísimo</span>',
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      white-space: nowrap;
    }
    /* El SVG oficial incluye un margen interno. */
    img {
      margin-left: -11px;
    }
    span {
      font: 600 1.1rem/1.05 var(--titulo);
      color: var(--texto);
      letter-spacing: -0.3px;
    }
  `,
})
export class Marca {}

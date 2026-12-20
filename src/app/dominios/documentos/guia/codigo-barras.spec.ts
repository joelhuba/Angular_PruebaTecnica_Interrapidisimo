import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { codificarCode128 } from './code128';
import { CodigoBarras } from './codigo-barras';

describe('Código de barras de la guía', () => {
  it('codifica la remesa en Code 128 con inicio, dígito de control y fin', () => {
    // Inicio B, 1, 0, 0, 0, 0, 0, 1, control 45 y fin.
    expect(codificarCode128(1000001).join('')).toBe(
      ['211214', '123221', ...Array(5).fill('123122'), '123221', '113123', '2331112'].join(''),
    );
  });

  it('cambia el código con cada remesa y rechaza números inválidos', () => {
    expect(codificarCode128(1000002)).not.toEqual(codificarCode128(1000001));
    for (const numero of [-1, 1.5, NaN]) expect(() => codificarCode128(numero)).toThrow();
  });

  it('dibuja las barras con margen y muestra el número legible', async () => {
    const vista = TestBed.createComponent(CodigoBarras);
    vista.componentRef.setInput('numero', 1000001);
    await vista.whenStable();
    const pagina: HTMLElement = vista.nativeElement;
    expect(pagina.querySelector('svg')?.getAttribute('aria-label')).toContain('1000001');
    expect(pagina.querySelector('svg')?.getAttribute('viewBox')).toBe('0 0 132 34');
    expect(pagina.querySelector('path')?.getAttribute('d')).toMatch(/^M10 0h2/);
    expect(pagina.textContent).toContain('1000001');
  });
});

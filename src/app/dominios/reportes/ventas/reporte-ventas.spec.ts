import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { Api } from '../../../nucleo/configuraciones/api';
import { Venta } from '../modelos/venta.modelo';
import { ReporteVentas } from './reporte-ventas';

const venta: Venta = {
  numeroRemesa: 1000001,
  fechaRegistro: '2026-11-02T15:00:00Z',
  ciudadOrigen: 'Bogotá',
  direccionOrigen: 'Calle 12',
  ciudadDestino: 'Medellín',
  direccionDestino: 'Carrera 9',
  peso: 4,
  valorDeclarado: 80000,
  total: 54085.5,
};

async function mostrar(get: ReturnType<typeof vi.fn>) {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), { provide: Api, useValue: { get } }],
  });
  const vista = TestBed.createComponent(ReporteVentas);
  await vista.whenStable();
  return { vista, pagina: vista.nativeElement as HTMLElement };
}

describe('Reporte de ventas', () => {
  it('vincula las acciones de impresión con la remesa original', async () => {
    const get = vi.fn(() => of([venta]));
    const { pagina } = await mostrar(get);

    expect(get).toHaveBeenCalledWith('reportes/ventas');
    const fila = pagina.querySelector('tbody tr')!;
    expect(fila.textContent).toContain('Calle 12');
    expect(fila.textContent).toContain('Carrera 9');
    expect(fila.textContent).toContain('$80.000,00');
    expect(fila.textContent).toContain('$54.085,50');
    expect(fila.querySelector('a[href="/documentos/guia/1000001"]')).toBeTruthy();
    expect(fila.querySelector('a[href="/documentos/factura/1000001"]')).toBeTruthy();
  });

  it('pagina y filtra por ciudad sin tildes, dirección o remesa sin consultar de nuevo', async () => {
    const ventas = Array.from({ length: 11 }, (_, i) => ({
      ...venta,
      numeroRemesa: 1000011 - i,
      ciudadDestino: i === 10 ? 'Pasto' : 'Medellín',
    }));
    const get = vi.fn(() => of(ventas));
    const { vista, pagina } = await mostrar(get);
    const filas = () => pagina.querySelectorAll('tbody tr');
    expect(filas()).toHaveLength(10);
    pagina.querySelector<HTMLButtonElement>('button[aria-label="Página siguiente"]')!.click();
    await vista.whenStable();
    expect(filas()).toHaveLength(1);

    const buscador = pagina.querySelector('input')!;
    for (const [valor, cantidad] of [
      ['MEDELLIN', 10],
      ['1000001', 1],
      ['Calle 12', 10],
      ['XYZ', 0],
    ] as const) {
      buscador.value = valor;
      buscador.dispatchEvent(new Event('input'));
      await vista.whenStable();
      expect(filas()).toHaveLength(cantidad);
    }
    expect(pagina.textContent).toContain('Sin resultados');
    expect(get).toHaveBeenCalledTimes(1);
  });

  it('permite reintentar si falla la consulta y distingue un reporte vacío', async () => {
    const get = vi
      .fn()
      .mockReturnValueOnce(throwError(() => new Error('Sin conexión')))
      .mockReturnValueOnce(of([]));
    const { vista, pagina } = await mostrar(get);
    expect(pagina.querySelector('[role="alert"]')?.textContent).toContain('Sin conexión');
    pagina.querySelector<HTMLButtonElement>('button[aria-label="Actualizar ventas"]')!.click();
    await vista.whenStable();
    expect(pagina.textContent).toContain('Aún no hay ventas registradas');
    expect(get).toHaveBeenCalledTimes(2);
  });
});

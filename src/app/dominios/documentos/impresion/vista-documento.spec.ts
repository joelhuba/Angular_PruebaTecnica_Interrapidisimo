import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { Api } from '../../../nucleo/configuraciones/api';
import { RUTAS_DOCUMENTOS } from '../documentos.routes';
import { Factura, Guia, PersonaDocumento } from '../modelos/documento.modelo';

const titular: PersonaDocumento = {
  tipoDocumento: 'CC',
  numeroDocumento: '0123456789',
  primerNombre: 'Ana',
  segundoNombre: null,
  primerApellido: 'Díaz',
  segundoApellido: 'Muñoz',
  ciudad: 'Montería',
  direccion: 'Calle 9 # 10-20',
  telefono: '3001234567',
};

const registro = { numeroRemesa: 1000001, fechaRegistro: '2026-11-22T13:30:00Z' };

async function abrir(ruta: string, get: ReturnType<typeof vi.fn>) {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([{ path: 'documentos', children: RUTAS_DOCUMENTOS }]),
      { provide: Api, useValue: { get } },
    ],
  });
  const visor = await RouterTestingHarness.create('/documentos/' + ruta);
  await visor.fixture.whenStable();
  return visor.routeNativeElement!;
}

describe('Impresión de documentos', () => {
  it('muestra los datos de ambos participantes y el paquete de la guía consultada', async () => {
    const guia: Guia = {
      ...registro,
      remitente: titular,
      destinatario: {
        ...titular,
        primerNombre: 'Juan',
        segundoNombre: 'Luis',
        ciudad: 'Bogotá',
        direccion: 'Carrera 11 # 10-35',
      },
      paquete: { largo: 0.4, ancho: 0.3, alto: 0.2, peso: 4, valorDeclarado: 80000 },
      liquidacion: { volumen: 0.024 },
    };
    const get = vi.fn(() => of(guia));
    const pagina = await abrir('guia/1000001', get);

    expect(get).toHaveBeenCalledWith('envios/1000001/guia');
    expect(pagina.querySelector('a')?.getAttribute('href')).toBe('/reportes/ventas');
    for (const dato of [
      '1000001',
      'Ana Díaz Muñoz',
      'Juan Luis Díaz Muñoz',
      'Montería',
      'Bogotá',
      titular.direccion,
      guia.destinatario.direccion,
      '4 kg',
      'm³',
      '$80.000,00',
    ]) {
      expect(pagina.textContent).toContain(dato);
    }
  });

  it('imprime la factura histórica del remitente y permite volver al resultado de la venta', async () => {
    const factura: Factura = {
      ...registro,
      titular,
      liquidacion: {
        valorBruto: 45000,
        porcentajeRecargo: 2,
        recargo: 900,
        subtotal: 45900,
        porcentajeIva: 19,
        iva: 8721,
        total: 54621,
      },
    };
    const get = vi.fn(() => of(factura));
    const pagina = await abrir('factura/1000001?origen=venta', get);
    expect(get).toHaveBeenCalledExactlyOnceWith('envios/1000001/factura');
    expect(pagina.querySelector('a')?.getAttribute('href')).toBe('/envios/resultado/1000001');
    for (const dato of [
      'Ana Díaz Muñoz',
      '0123456789',
      '$45.000,00',
      '$900,00',
      '$8.721,00',
      '$54.621,00',
    ]) {
      expect(pagina.textContent).toContain(dato);
    }

    const imprimir = vi.spyOn(window, 'print').mockImplementation(() => {});
    pagina.querySelector('button')!.click();
    expect(imprimir).toHaveBeenCalledTimes(1);
    imprimir.mockRestore();
  });

  it('impide imprimir una remesa inexistente', async () => {
    const get = vi.fn(() => throwError(() => new Error('Remesa no encontrada')));
    const pagina = await abrir('guia/1000001', get);
    expect(pagina.querySelector('[role="alert"]')?.textContent).toContain('Remesa no encontrada');
    expect(pagina.querySelector('article')).toBeNull();
    expect(pagina.textContent).not.toContain('Imprimir guía');
  });
});

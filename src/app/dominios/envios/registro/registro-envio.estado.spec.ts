import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of, Subject, throwError } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorApi } from '../../../nucleo/excepciones/error-api';
import { EnvioApi } from '../acceso-datos/envio-api.servicio';
import { calcularLiquidacion } from '../liquidacion/calcular-liquidacion';
import { Liquidacion } from '../modelos/liquidacion.modelo';
import { RegistroEnvioEstado } from './registro-envio.estado';

const tarifas = {
  tarifaBase: 45000,
  pesoBase: 5,
  valorKiloAdicional: 2000,
  porcentajeIva: 19,
  valorDeclaradoMaximo: 1500000,
  volumenMaximo: 1.2,
  rangos: [
    { hasta: 100000, porcentaje: 1 },
    { hasta: 1500000, porcentaje: 4 },
  ],
};
const paquete = { peso: 4, largo: 0.4, ancho: 0.3, alto: 0.2, valorDeclarado: 80000 };
const persona = {
  numeroDocumento: '12345',
  primerNombre: 'María',
  primerApellido: 'Pérez',
  idCiudad: 11001,
  telefono: '3001234567',
  direccion: 'Calle 1 # 2-3',
};

describe('Registro y confirmación de envíos', () => {
  const navegar = vi.fn();
  const api = {
    ciudades: () => of([{ idCiudad: 11001, nombre: 'Bogotá D.C.' }]),
    parametros: vi.fn(),
    cotizar: vi.fn(),
    registrar: vi.fn(),
  };
  let estado: RegistroEnvioEstado;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.resetAllMocks();
    api.parametros.mockReturnValue(of(tarifas));
    api.cotizar.mockReturnValue(of(calcularLiquidacion(paquete, tarifas)));
    TestBed.configureTestingModule({
      providers: [
        RegistroEnvioEstado,
        { provide: EnvioApi, useValue: api },
        { provide: Router, useValue: { navigate: navegar } },
      ],
    });
    estado = TestBed.inject(RegistroEnvioEstado);
    estado.formulario.patchValue({ remitente: persona, destinatario: persona, paquete });
    TestBed.tick();
  });

  afterEach(() => vi.useRealTimers());

  it('calcula de inmediato y espera la cotización de la API para habilitar la venta', () => {
    expect(estado.liquidacion()?.total).toBe(54085.5);
    expect(estado.volumen()).toBe(0.024);
    estado.registrar();
    expect(api.registrar).not.toHaveBeenCalled();
    vi.advanceTimersByTime(350);
    expect(api.cotizar).toHaveBeenCalledWith(paquete);
    expect(estado.lista()).toBe(true);
  });

  it('descarta una respuesta tardía después de editar el paquete', () => {
    const anterior = new Subject<Liquidacion>();
    api.cotizar.mockReturnValueOnce(anterior);
    vi.advanceTimersByTime(350);
    estado.controles.paquete.patchValue({ peso: 6 });
    TestBed.tick();
    anterior.next(calcularLiquidacion(paquete, tarifas));
    expect(estado.lista()).toBe(false);
    expect(estado.liquidacion()?.valorBruto).toBe(47000);
  });

  it('no registra una venta si el servidor rechaza el paquete', () => {
    api.cotizar.mockReturnValue(throwError(() => new ErrorApi('Volumen excedido', 422)));
    vi.advanceTimersByTime(350);
    expect(estado.rechazo()).toBe('Volumen excedido');
    estado.registrar();
    expect(api.registrar).not.toHaveBeenCalled();
  });

  it('bloquea el doble envío y navega a la remesa asignada por el servidor', () => {
    const respuesta = new Subject<{ numeroRemesa: number }>();
    api.registrar.mockReturnValue(respuesta);
    vi.advanceTimersByTime(350);
    estado.registrar();
    estado.registrar();
    expect(api.registrar).toHaveBeenCalledTimes(1);
    expect(api.registrar.mock.calls[0][0]).toMatchObject({ paquete, totalEsperado: 54085.5 });
    respuesta.next({ numeroRemesa: 1000001 });
    expect(navegar).toHaveBeenCalledWith(['/envios/resultado', 1000001], { replaceUrl: true });
  });

  it('ante un 409 actualiza el valor y espera una segunda confirmación explícita', () => {
    vi.advanceTimersByTime(350);
    const nuevas = { ...tarifas, tarifaBase: 50000 };
    api.registrar.mockReturnValueOnce(
      throwError(() => new ErrorApi('Tarifa modificada', 409, {}, 60095)),
    );
    api.parametros.mockReturnValue(of(nuevas));
    api.cotizar.mockReturnValue(of(calcularLiquidacion(paquete, nuevas)));
    estado.registrar();
    expect(estado.cambioTarifa()).toBe(true);
    expect(estado.lista()).toBe(false);
    TestBed.tick();
    vi.advanceTimersByTime(350);
    expect(estado.liquidacion()?.total).toBe(60095);
    expect(api.registrar).toHaveBeenCalledTimes(1);
    api.registrar.mockReturnValue(of({ numeroRemesa: 1000001 }));
    estado.registrar();
    expect(api.registrar.mock.calls[1][0].totalEsperado).toBe(60095);
  });
});

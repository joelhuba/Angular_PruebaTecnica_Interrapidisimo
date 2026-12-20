import { describe, expect, it } from 'vitest';
import type { Paquete } from '../modelos/paquete.modelo';
import type { ParametrosTarifarios } from '../modelos/parametro-tarifario.modelo';
import { calcularLiquidacion, calcularVolumen } from './calcular-liquidacion';

const tarifas: ParametrosTarifarios = {
  tarifaBase: 45_000,
  pesoBase: 5,
  valorKiloAdicional: 2_000,
  valorDeclaradoMaximo: 1_500_000,
  volumenMaximo: 1.2,
  porcentajeIva: 19,
  rangos: [
    { hasta: 100_000, porcentaje: 1 },
    { hasta: 500_000, porcentaje: 1.5 },
    { hasta: 750_000, porcentaje: 2.5 },
    { hasta: 1_000_000, porcentaje: 3 },
    { hasta: 1_500_000, porcentaje: 4 },
  ],
};

const paquete: Paquete = { largo: 0.4, ancho: 0.3, alto: 0.2, peso: 4, valorDeclarado: 80_000 };

describe('Liquidación de envíos', () => {
  it('liquida el envío estándar de 4 kg', () => {
    expect(calcularLiquidacion(paquete, tarifas)).toEqual({
      volumen: 0.024,
      valorBruto: 45_000,
      porcentajeRecargo: 1,
      recargo: 450,
      subtotal: 45_450,
      porcentajeIva: 19,
      iva: 8_635.5,
      total: 54_085.5,
    });
  });

  it('liquida el envío intermedio de 8 kg', () => {
    const intermedio = { largo: 0.5, ancho: 0.5, alto: 0.4, peso: 8, valorDeclarado: 600_000 };
    expect(calcularLiquidacion(intermedio, tarifas)).toEqual({
      volumen: 0.1,
      valorBruto: 51_000,
      porcentajeRecargo: 2.5,
      recargo: 1_275,
      subtotal: 52_275,
      porcentajeIva: 19,
      iva: 9_932.25,
      total: 62_207.25,
    });
  });

  it('liquida el envío pesado de 15 kg', () => {
    const pesado = { largo: 1, ancho: 1, alto: 1, peso: 15, valorDeclarado: 1_200_000 };
    expect(calcularLiquidacion(pesado, tarifas)).toEqual({
      volumen: 1,
      valorBruto: 65_000,
      porcentajeRecargo: 4,
      recargo: 2_600,
      subtotal: 67_600,
      porcentajeIva: 19,
      iva: 12_844,
      total: 80_444,
    });
  });

  it.each([
    [100_000, 1],
    [100_000.01, 1.5],
    [500_000, 1.5],
    [500_000.01, 2.5],
    [750_000, 2.5],
    [750_000.01, 3],
    [1_000_000, 3],
    [1_000_000.01, 4],
    [1_500_000, 4],
  ])('con %s COP declarados aplica un recargo de %s %%', (valorDeclarado, porcentaje) => {
    const calculo = calcularLiquidacion({ ...paquete, valorDeclarado }, tarifas);
    expect(calculo.porcentajeRecargo).toBe(porcentaje);
  });

  it('acepta el volumen máximo exacto sin error de punto flotante', () => {
    const limite = { ...paquete, largo: 0.8, ancho: 1.5, alto: 1 };
    expect(calcularVolumen(limite)).toBe(1.2);
    expect(calcularLiquidacion(limite, tarifas).volumen).toBe(1.2);
  });

  it.each([
    [1.21, 1, 1],
    [1.5, 1, 0.9],
    [1.201, 1, 1],
  ])('rechaza el volumen excesivo de %s × %s × %s m sin redondearlo', (largo, ancho, alto) => {
    const grande = { ...paquete, largo, ancho, alto };
    expect(() => calcularLiquidacion(grande, tarifas)).toThrow(/volumen/);
  });

  it('rechaza $1.500.001 con los parámetros iniciales', () => {
    const excesivo = { ...paquete, valorDeclarado: 1_500_001 };
    expect(() => calcularLiquidacion(excesivo, tarifas)).toThrow(/valor declarado/);
  });

  it('aplica los valores recibidos y cobra las fracciones de kilo proporcionalmente', () => {
    const actualizadas = {
      ...tarifas,
      tarifaBase: 30_000,
      pesoBase: 3.5,
      valorKiloAdicional: 1_000,
      porcentajeIva: 10,
      rangos: [{ hasta: 100_000, porcentaje: 2 }],
    };
    expect(calcularLiquidacion(paquete, actualizadas)).toMatchObject({
      valorBruto: 30_500,
      recargo: 610,
      iva: 3_111,
      total: 34_221,
    });
  });

  it('redondea el recargo antes del IVA y los medios centavos hacia arriba', () => {
    const conRecargo = calcularLiquidacion(paquete, { ...tarifas, tarifaBase: 10.5 });
    expect(conRecargo).toMatchObject({ recargo: 0.11, subtotal: 10.61, iva: 2.02, total: 12.63 });
    const conIva = calcularLiquidacion(paquete, { ...tarifas, tarifaBase: 10, porcentajeIva: 5 });
    expect(conIva).toMatchObject({ iva: 0.51, total: 10.61 });
  });

  it('extiende el porcentaje del último tramo sin reordenar el catálogo original', () => {
    const rangos = [
      { hasta: 1_500_000, porcentaje: 5 },
      { hasta: 100_000, porcentaje: 1 },
    ];
    const ampliadas = { ...tarifas, valorDeclaradoMaximo: 2_000_000, rangos };
    const grande = { ...paquete, valorDeclarado: 2_000_000 };
    expect(calcularLiquidacion(grande, ampliadas).total).toBe(56_227.5);
    expect(rangos[0].hasta).toBe(1_500_000);
    expect(() =>
      calcularLiquidacion({ ...grande, valorDeclarado: 2_000_000.01 }, ampliadas),
    ).toThrow(/valor declarado/);
  });

  it('reduce los topes en función de los parámetros en vigor', () => {
    const reducidas = { ...tarifas, valorDeclaradoMaximo: 600_000, volumenMaximo: 0.024 };
    const limite = { ...paquete, valorDeclarado: 600_000 };
    expect(calcularLiquidacion(limite, reducidas).porcentajeRecargo).toBe(2.5);
    expect(() => calcularLiquidacion({ ...limite, alto: 0.201 }, reducidas)).toThrow(/volumen/);
    expect(() => calcularLiquidacion({ ...limite, valorDeclarado: 600_000.01 }, reducidas)).toThrow(
      /valor declarado/,
    );
  });

  it.each([
    { peso: 0 },
    { alto: -1 },
    { ancho: NaN },
    { largo: 0.0001 },
    { peso: 1_000_000 },
    { valorDeclarado: 0 },
    { valorDeclarado: 10.005 },
  ])('rechaza las entradas no válidas %j', (cambios) => {
    expect(() => calcularLiquidacion({ ...paquete, ...cambios }, tarifas)).toThrow();
  });

  it.each([
    { rangos: [] },
    { rangos: [tarifas.rangos[0], tarifas.rangos[0]] },
    { rangos: [{ hasta: 10, porcentaje: -1 }] },
    { porcentajeIva: 101 },
    { valorDeclaradoMaximo: 0 },
  ])('rechaza los parámetros incoherentes %j', (cambios) => {
    expect(() => calcularLiquidacion(paquete, { ...tarifas, ...cambios })).toThrow(/parámetros/);
  });
});

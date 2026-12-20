import Decimal from 'decimal.js';
import type { Liquidacion } from '../modelos/liquidacion.modelo';
import type { Paquete } from '../modelos/paquete.modelo';
import type { ParametrosTarifarios } from '../modelos/parametro-tarifario.modelo';

type Dimensiones = Pick<Paquete, 'largo' | 'ancho' | 'alto'>;

// Aísla la precisión y el redondeo de otras operaciones de la aplicación.
const Numero = Decimal.clone({ precision: 29, rounding: Decimal.ROUND_HALF_UP });
const formatoLimite = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 6 });

/** Indica si el valor es un número finito mayor que cero. */
function positivo(valor: number): boolean {
  return Number.isFinite(valor) && valor > 0;
}

/** Indica si el valor es un porcentaje entre 0 y 100. */
function porcentajeValido(valor: number): boolean {
  return Number.isFinite(valor) && valor >= 0 && valor <= 100;
}

/**
 * Valida una medida o el peso y lo convierte a decimal exacto.
 *
 * @throws Error si no es positivo o excede 6 enteros y 3 decimales.
 */
function medida(valor: number, nombre: string): Decimal {
  if (!positivo(valor)) {
    throw new Error(`El ${nombre} debe ser mayor que cero.`);
  }
  const decimal = new Numero(valor);
  if (valor >= 1_000_000 || decimal.decimalPlaces() > 3) {
    throw new Error(`El ${nombre} admite hasta 6 enteros y 3 decimales.`);
  }
  return decimal;
}

/** Multiplica las tres medidas sin pérdida de precisión. */
function volumenExacto({ largo, ancho, alto }: Dimensiones): Decimal {
  return medida(largo, 'largo').mul(medida(ancho, 'ancho')).mul(medida(alto, 'alto'));
}

/** Calcula el volumen del paquete en metros cúbicos. */
export function calcularVolumen(paquete: Dimensiones): number {
  return volumenExacto(paquete).toNumber();
}

/**
 * Valida los parámetros y obtiene el recargo que corresponde al valor declarado.
 *
 * @throws Error si los parámetros no son válidos o se supera el valor máximo.
 */
function obtenerPorcentajeRecargo(declarado: number, parametros: ParametrosTarifarios): number {
  const { rangos, valorDeclaradoMaximo } = parametros;
  if (
    !positivo(parametros.tarifaBase) ||
    !positivo(parametros.pesoBase) ||
    !Number.isFinite(parametros.valorKiloAdicional) ||
    parametros.valorKiloAdicional < 0 ||
    !positivo(valorDeclaradoMaximo) ||
    !positivo(parametros.volumenMaximo) ||
    !porcentajeValido(parametros.porcentajeIva) ||
    !rangos?.length ||
    rangos.some((r) => !positivo(r?.hasta) || !porcentajeValido(r.porcentaje)) ||
    new Set(rangos.map((r) => r.hasta)).size !== rangos.length
  ) {
    throw new Error('Los parámetros de liquidación no son válidos. Actualice las tarifas.');
  }
  if (declarado > valorDeclaradoMaximo) {
    throw new Error(
      `El valor declarado supera el máximo permitido de $${formatoLimite.format(valorDeclaradoMaximo)} COP.`,
    );
  }

  // Si se amplía el tope, el porcentaje del último tramo cubre la diferencia.
  const ordenados = [...rangos].sort((a, b) => a.hasta - b.hasta);
  const rango = ordenados.find((r) => declarado <= r.hasta) ?? ordenados[ordenados.length - 1];
  return rango.porcentaje;
}

/**
 * Estima el valor del envío con las mismas reglas de la API, para mostrarlo mientras se escribe.
 * El valor definitivo siempre lo calcula el servidor.
 *
 * @param paquete Medidas en metros, peso en kilogramos y valor declarado en COP.
 * @param parametros Tarifas, límites y rangos vigentes.
 * @returns Desglose del flete, recargo, IVA y total.
 * @throws Error si el paquete o los parámetros incumplen una regla.
 */
export function calcularLiquidacion(
  paquete: Paquete,
  parametros: ParametrosTarifarios,
): Liquidacion {
  const peso = medida(paquete.peso, 'peso');
  const { valorDeclarado } = paquete;
  if (!positivo(valorDeclarado)) {
    throw new Error('El valor declarado debe ser mayor que cero.');
  }
  if (valorDeclarado >= 1e16 || new Numero(valorDeclarado).decimalPlaces() > 2) {
    throw new Error('El valor declarado admite hasta 16 enteros y 2 decimales.');
  }

  const porcentajeRecargo = obtenerPorcentajeRecargo(valorDeclarado, parametros);
  const volumen = volumenExacto(paquete);
  if (volumen.gt(parametros.volumenMaximo)) {
    throw new Error(
      `El volumen del paquete supera el máximo permitido de ${formatoLimite.format(parametros.volumenMaximo)} m³.`,
    );
  }

  const adicionales = Numero.max(0, peso.minus(parametros.pesoBase));
  const bruto = adicionales.mul(parametros.valorKiloAdicional).plus(parametros.tarifaBase).toDP(2);
  // La API redondea cada concepto antes de formar la base del siguiente.
  const recargo = bruto.mul(porcentajeRecargo).div(100).toDP(2);
  const subtotal = bruto.plus(recargo);
  const iva = subtotal.mul(parametros.porcentajeIva).div(100).toDP(2);

  return {
    volumen: volumen.toNumber(),
    valorBruto: bruto.toNumber(),
    porcentajeRecargo,
    recargo: recargo.toNumber(),
    subtotal: subtotal.toNumber(),
    porcentajeIva: parametros.porcentajeIva,
    iva: iva.toNumber(),
    total: subtotal.plus(iva).toNumber(),
  };
}

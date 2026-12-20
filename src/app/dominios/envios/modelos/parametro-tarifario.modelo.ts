/** Porcentaje de recargo aplicable hasta un valor declarado, inclusive. */
export interface RangoValorDeclarado {
  readonly hasta: number;
  readonly porcentaje: number;
}

/** Tarifas, límites e IVA configurados en la base de datos. */
export interface ParametrosTarifarios {
  readonly tarifaBase: number;
  readonly pesoBase: number;
  readonly valorKiloAdicional: number;
  readonly valorDeclaradoMaximo: number;
  readonly volumenMaximo: number;
  readonly porcentajeIva: number;
  readonly rangos: readonly RangoValorDeclarado[];
}

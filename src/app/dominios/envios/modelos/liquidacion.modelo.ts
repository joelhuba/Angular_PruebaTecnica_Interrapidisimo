/** Desglose del valor de un envío. Los importes están en COP y el volumen en m³. */
export interface Liquidacion {
  readonly volumen: number;
  readonly valorBruto: number;
  readonly porcentajeRecargo: number;
  readonly recargo: number;
  readonly subtotal: number;
  readonly porcentajeIva: number;
  readonly iva: number;
  readonly total: number;
}

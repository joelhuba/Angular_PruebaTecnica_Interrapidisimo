/** Fila del reporte de ventas. */
export interface Venta {
  numeroRemesa: number;
  fechaRegistro: string;
  ciudadOrigen: string;
  direccionOrigen: string;
  ciudadDestino: string;
  direccionDestino: string;
  peso: number;
  valorDeclarado: number;
  total: number;
}

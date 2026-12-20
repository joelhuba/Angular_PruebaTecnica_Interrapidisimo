/** Paquete por enviar: medidas en metros, peso en kilogramos y valor declarado en COP. */
export interface Paquete {
  readonly largo: number;
  readonly ancho: number;
  readonly alto: number;
  readonly peso: number;
  readonly valorDeclarado: number;
}

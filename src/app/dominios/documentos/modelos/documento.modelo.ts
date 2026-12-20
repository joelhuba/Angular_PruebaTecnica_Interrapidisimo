/** Datos de una persona que aparecen en los documentos. */
export interface PersonaDocumento {
  tipoDocumento: string;
  numeroDocumento: string;
  primerNombre: string;
  segundoNombre: string | null;
  primerApellido: string;
  segundoApellido: string | null;
  ciudad: string;
  direccion: string;
  telefono: string;
}

/** Datos comunes que identifican un envío en sus documentos. */
interface IdentificacionEnvio {
  numeroRemesa: number;
  fechaRegistro: string;
}

/** Datos de la guía de envío. */
export interface Guia extends IdentificacionEnvio {
  remitente: PersonaDocumento;
  destinatario: PersonaDocumento;
  paquete: {
    largo: number;
    ancho: number;
    alto: number;
    peso: number;
    valorDeclarado: number;
  };
  liquidacion: { volumen: number };
}

/** Datos de la factura, emitida a nombre del remitente. */
export interface Factura extends IdentificacionEnvio {
  titular: PersonaDocumento;
  liquidacion: {
    valorBruto: number;
    porcentajeRecargo: number;
    recargo: number;
    subtotal: number;
    porcentajeIva: number;
    iva: number;
    total: number;
  };
}

/** Documento imprimible. El campo `tipo` determina la forma de sus datos. */
export type Documento = { tipo: 'guia'; datos: Guia } | { tipo: 'factura'; datos: Factura };

import { TipoDocumento } from '../enumeraciones/tipo-documento.enum';

/** Datos del remitente o del destinatario. */
export interface Participante {
  tipoDocumento: TipoDocumento;
  numeroDocumento: string;
  primerNombre: string;
  segundoNombre: string | null;
  primerApellido: string;
  segundoApellido: string | null;
  idCiudad: number;
  direccion: string;
  telefono: string;
}

import { Liquidacion } from '../../modelos/liquidacion.modelo';
import { Paquete } from '../../modelos/paquete.modelo';
import { Participante } from '../../modelos/participante.modelo';

/** Datos para registrar una venta. `totalEsperado` permite detectar un cambio de tarifa. */
export interface RegistrarEnvioSolicitud {
  remitente: Participante;
  destinatario: Participante;
  paquete: Paquete;
  totalEsperado: number;
}

/** Envío registrado que devuelve la API. */
export interface EnvioRespuesta {
  numeroRemesa: number;
  fechaRegistro: string;
  remitente: Participante & { ciudad: string };
  destinatario: Participante & { ciudad: string };
  paquete: Paquete;
  liquidacion: Liquidacion;
}

import { inject, Injectable } from '@angular/core';
import { Api } from '../../../nucleo/configuraciones/api';
import { AutenticacionRespuesta } from './dtos/autenticacion.respuesta';

/** Acceso a los servicios de autenticación de la API. */
@Injectable({ providedIn: 'root' })
export class AutenticacionApi {
  private readonly api = inject(Api);

  /** Envía las credenciales y obtiene el token de acceso. */
  iniciarSesion(usuario: string, contrasena: string) {
    return this.api.post<AutenticacionRespuesta>('autenticacion/login', { usuario, contrasena });
  }
}

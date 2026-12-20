/** Datos de la sesión devueltos por la API al autenticar al usuario. */
export interface AutenticacionRespuesta {
  token: string;
  expiraEn: string;
  usuario: string;
}

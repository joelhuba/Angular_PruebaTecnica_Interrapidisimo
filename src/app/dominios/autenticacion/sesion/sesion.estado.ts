import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AutenticacionRespuesta } from '../acceso-datos/dtos/autenticacion.respuesta';

const CLAVE = 'sesion';

/** Estado global de la sesión del usuario. */
@Injectable({ providedIn: 'root' })
export class SesionEstado {
  private readonly router = inject(Router);
  // sessionStorage conserva la sesión al recargar y la elimina al cerrar la pestaña.
  private readonly sesion = signal<AutenticacionRespuesta | null>(null);
  private temporizador?: ReturnType<typeof setTimeout>;

  /** Nombre del usuario autenticado, o texto vacío si no hay sesión. */
  readonly usuario = computed(() => this.sesion()?.usuario ?? '');

  /** Indica si la última sesión terminó por vencimiento. */
  readonly expirada = signal(false);

  /** Recupera la sesión tras una recarga. Descarta los datos vencidos o dañados. */
  constructor() {
    const guardada = sessionStorage.getItem(CLAVE);
    if (!guardada) return;
    try {
      this.iniciar(JSON.parse(guardada));
    } catch {
      sessionStorage.removeItem(CLAVE);
    }
  }

  /**
   * Guarda la sesión y programa su cierre para cuando venza el token.
   *
   * @throws Error si los datos están incompletos o el token ya venció.
   */
  iniciar(datos: AutenticacionRespuesta) {
    const vigencia = Date.parse(datos.expiraEn) - Date.now();
    if (
      !datos.token?.trim() ||
      !datos.usuario?.trim() ||
      !Number.isFinite(vigencia) ||
      vigencia <= 0
    ) {
      throw new Error('La sesión recibida no es válida. Intenta de nuevo.');
    }
    clearTimeout(this.temporizador);
    this.sesion.set(datos);
    sessionStorage.setItem(CLAVE, JSON.stringify(datos));
    this.expirada.set(false);
    this.temporizador = setTimeout(() => this.cerrar(true), vigencia);
  }

  /** Devuelve el token si no ha vencido, o `null` en caso contrario. */
  tokenVigente(): string | null {
    const sesion = this.sesion();
    return sesion && Date.parse(sesion.expiraEn) > Date.now() ? sesion.token : null;
  }

  /**
   * Elimina la sesión y lleva al inicio de sesión.
   *
   * @param porExpiracion Indica si se debe informar que la sesión venció.
   */
  cerrar(porExpiracion = false) {
    clearTimeout(this.temporizador);
    this.sesion.set(null);
    sessionStorage.removeItem(CLAVE);
    this.expirada.set(porExpiracion);
    void this.router.navigateByUrl('/inicio-sesion', { replaceUrl: true });
  }
}

import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Icono } from '../../../compartido/componentes/icono/icono';
import { Marca } from '../../../compartido/componentes/marca/marca';
import { AutenticacionApi } from '../acceso-datos/autenticacion-api.servicio';
import { SesionEstado } from '../sesion/sesion.estado';

/** Página de inicio de sesión. */
@Component({
  selector: 'app-inicio-sesion',
  imports: [ReactiveFormsModule, Icono, Marca],
  templateUrl: './inicio-sesion.html',
  styleUrl: './inicio-sesion.scss',
})
export class InicioSesion {
  private readonly autenticacion = inject(AutenticacionApi);
  private readonly router = inject(Router);
  private readonly ruta = inject(ActivatedRoute);
  protected readonly sesion = inject(SesionEstado);
  protected readonly visible = signal(false);
  protected readonly ingresando = signal(false);
  protected readonly error = signal('');
  readonly formulario = inject(FormBuilder).nonNullable.group({
    usuario: ['', [Validators.required, Validators.maxLength(100), Validators.pattern(/.*\S.*/)]],
    contrasena: [
      '',
      [Validators.required, Validators.maxLength(256), Validators.pattern(/.*\S.*/)],
    ],
  });

  /**
   * Valida el formulario, inicia la sesión y vuelve a la página solicitada. Solo admite destinos
   * internos conocidos para evitar redirecciones externas.
   */
  async ingresar() {
    if (this.ingresando()) return;
    this.formulario.markAllAsTouched();
    this.error.set('');
    if (this.formulario.invalid) return;

    const { usuario, contrasena } = this.formulario.getRawValue();
    this.ingresando.set(true);
    try {
      const datos = await firstValueFrom(
        this.autenticacion.iniciarSesion(usuario.trim(), contrasena),
      );
      this.sesion.iniciar(datos);
      const volver = this.ruta.snapshot.queryParamMap.get('volver') ?? '';
      const destino = /^\/(envios|reportes|documentos)\//.test(volver)
        ? volver
        : '/envios/registro';
      await this.router.navigateByUrl(destino, { replaceUrl: true });
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : 'No se pudo iniciar sesión.');
    } finally {
      this.ingresando.set(false);
    }
  }
}

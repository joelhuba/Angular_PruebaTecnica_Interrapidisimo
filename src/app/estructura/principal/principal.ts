import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Icono } from '../../compartido/componentes/icono/icono';
import { Marca } from '../../compartido/componentes/marca/marca';
import { SesionEstado } from '../../dominios/autenticacion/sesion/sesion.estado';

/** Estructura de las páginas privadas, con la navegación y el cierre de sesión. */
@Component({
  selector: 'app-principal',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icono, Marca],
  templateUrl: './principal.html',
  styleUrl: './principal.scss',
})
export class Principal {
  protected readonly sesion = inject(SesionEstado);
}

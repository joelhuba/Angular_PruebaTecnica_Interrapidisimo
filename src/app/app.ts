import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/** Componente raíz. Muestra la página correspondiente a la ruta activa. */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}

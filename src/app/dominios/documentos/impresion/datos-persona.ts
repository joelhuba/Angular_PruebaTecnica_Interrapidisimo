import { Component, computed, input } from '@angular/core';
import { PersonaDocumento } from '../modelos/documento.modelo';

/** Datos del remitente, destinatario o titular dentro de un documento. */
@Component({
  selector: 'app-datos-persona',
  template: `
    <h2>{{ titulo() }}</h2>
    <strong>{{ nombre() }}</strong>
    <p>{{ persona().tipoDocumento }} {{ persona().numeroDocumento }}</p>
    <p>{{ persona().direccion }}</p>
    <p>{{ persona().ciudad }}</p>
    <p>Teléfono {{ persona().telefono }}</p>
  `,
  styles: `
    :host {
      display: block;
      overflow-wrap: anywhere;
      break-inside: avoid;
    }
    h2 {
      margin: 0 0 10px;
      text-transform: uppercase;
      letter-spacing: 1.3px;
      color: var(--primario);
      font-size: 12px;
    }
    p {
      margin: 3px 0 0;
    }
    strong {
      font-size: 1.14em;
    }
  `,
})
export class DatosPersona {
  readonly titulo = input.required<string>();
  readonly persona = input.required<PersonaDocumento>();

  /** Nombre completo, sin espacios sobrantes cuando faltan los datos opcionales. */
  protected readonly nombre = computed(() => {
    const { primerNombre, segundoNombre, primerApellido, segundoApellido } = this.persona();
    return [primerNombre, segundoNombre, primerApellido, segundoApellido].filter(Boolean).join(' ');
  });
}

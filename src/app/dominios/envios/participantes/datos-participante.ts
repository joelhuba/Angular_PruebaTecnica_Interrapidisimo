import { Component, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { FormatoEntrada } from '../../../compartido/directivas/formato-entrada.directiva';
import { tiposDocumento } from '../enumeraciones/tipo-documento.enum';
import type { Ciudad } from '../modelos/ciudad.modelo';
import { mensajeCampo, observarFormulario } from '../validadores/errores-campo';
import {
  digitos,
  direccion,
  type FormularioParticipante,
  letras,
  pasaporte,
} from './participante.formulario';

type Clave = keyof FormularioParticipante['controls'];

/** Describe un campo del formulario para mostrarlo en la plantilla. */
interface Campo {
  clave: Clave;
  etiqueta: string;
  ejemplo?: string;
  opcional?: boolean;
  maximo?: number;
}

/** Sección del formulario con los datos del remitente o del destinatario. */
@Component({
  selector: 'app-datos-participante',
  imports: [ReactiveFormsModule, FormatoEntrada],
  templateUrl: './datos-participante.html',
  styleUrl: './datos-participante.scss',
})
export class DatosParticipante {
  readonly formulario = input.required<FormularioParticipante>();
  readonly prefijo = input.required<string>();
  readonly ciudades = input.required<readonly Ciudad[]>();
  readonly errores = input<Record<string, string[]>>({});

  protected readonly tipos = tiposDocumento;
  protected readonly campos: readonly Campo[] = [
    { clave: 'tipoDocumento', etiqueta: 'Tipo de documento' },
    { clave: 'numeroDocumento', etiqueta: 'N.º de documento', ejemplo: '1020304050', maximo: 30 },
    { clave: 'primerNombre', etiqueta: 'Primer nombre', ejemplo: 'María', maximo: 80 },
    { clave: 'segundoNombre', etiqueta: 'Segundo nombre', opcional: true, maximo: 80 },
    { clave: 'primerApellido', etiqueta: 'Primer apellido', ejemplo: 'Gómez', maximo: 80 },
    { clave: 'segundoApellido', etiqueta: 'Segundo apellido', opcional: true, maximo: 80 },
    { clave: 'idCiudad', etiqueta: 'Ciudad' },
    { clave: 'telefono', etiqueta: 'Teléfono', ejemplo: '3001234567', maximo: 20 },
    { clave: 'direccion', etiqueta: 'Dirección', ejemplo: 'Calle 72 # 10-34', maximo: 200 },
  ];

  /** Actualiza la vista cuando cambia el estado del formulario. */
  constructor() {
    observarFormulario(this.formulario);
  }

  /** Devuelve los caracteres permitidos en un campo. El documento depende de su tipo. */
  protected formato(clave: Clave): RegExp {
    switch (clave) {
      case 'numeroDocumento':
        return this.formulario().controls.tipoDocumento.value === 'Pasaporte' ? pasaporte : digitos;
      case 'telefono':
        return digitos;
      case 'direccion':
        return direccion;
      default:
        return letras;
    }
  }

  /** Sugiere el teclado numérico en móviles para los campos que solo admiten dígitos. */
  protected teclado(clave: Clave) {
    return this.formato(clave) === digitos ? 'numeric' : 'text';
  }

  /** Devuelve el mensaje de error de un campo, o texto vacío si no hay que mostrarlo. */
  protected error(clave: Clave): string {
    const grupo = this.formulario();
    const control = grupo.controls[clave];
    const mensaje = mensajeCampo(control, this.errores()[clave]);
    if (mensaje) return mensaje;
    if (clave === 'numeroDocumento' && grupo.hasError('documentoInvalido')) {
      return grupo.controls.tipoDocumento.value === 'Pasaporte'
        ? 'Use letras y números sin espacios.'
        : 'Use solo números sin espacios.';
    }
    if (!control.touched || control.valid) return '';
    switch (clave) {
      case 'tipoDocumento':
        return 'Seleccione un tipo de documento.';
      case 'idCiudad':
        return 'Seleccione una ciudad.';
      case 'telefono':
        return 'Use solo números sin espacios.';
      case 'direccion':
        return 'Use letras, números, espacios, # y guiones.';
      default:
        return 'Use solo letras, sin espacios ni símbolos.';
    }
  }
}

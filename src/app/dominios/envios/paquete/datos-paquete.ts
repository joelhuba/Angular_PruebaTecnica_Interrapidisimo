import { Component, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { FormatoEntrada } from '../../../compartido/directivas/formato-entrada.directiva';
import { mensajeCampo, observarFormulario } from '../validadores/errores-campo';
import { type FormularioPaquete, importe, medida } from './paquete.formulario';

type Clave = keyof FormularioPaquete['controls'];

/** Sección del formulario con las medidas, el peso y el valor declarado. */
@Component({
  selector: 'app-datos-paquete',
  imports: [ReactiveFormsModule, FormatoEntrada],
  templateUrl: './datos-paquete.html',
  styleUrl: './datos-paquete.scss',
})
export class DatosPaquete {
  readonly formulario = input.required<FormularioPaquete>();
  readonly errores = input<Record<string, string[]>>({});

  protected readonly campos = [
    { clave: 'peso', etiqueta: 'Peso', unidad: 'kg', ejemplo: '0,0', patron: medida },
    { clave: 'largo', etiqueta: 'Largo', unidad: 'm', ejemplo: '0,00', patron: medida },
    { clave: 'ancho', etiqueta: 'Ancho', unidad: 'm', ejemplo: '0,00', patron: medida },
    { clave: 'alto', etiqueta: 'Alto', unidad: 'm', ejemplo: '0,00', patron: medida },
    {
      clave: 'valorDeclarado',
      etiqueta: 'Valor declarado',
      unidad: 'COP',
      ejemplo: '80000',
      patron: importe,
    },
  ] as const;

  /** Actualiza la vista cuando cambia el estado del formulario. */
  constructor() {
    observarFormulario(this.formulario);
  }

  /** Devuelve el mensaje de error de un campo, o texto vacío si no hay que mostrarlo. */
  protected error(clave: Clave): string {
    const control = this.formulario().controls[clave];
    const mensaje = mensajeCampo(control, this.errores()[clave]);
    if (mensaje || !control.touched || control.valid) return mensaje;
    return clave === 'valorDeclarado'
      ? 'Máximo 16 enteros y 2 decimales.'
      : 'Máximo 6 enteros y 3 decimales.';
  }
}

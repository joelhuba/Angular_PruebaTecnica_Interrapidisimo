import { booleanAttribute, Directive, ElementRef, forwardRef, inject, input } from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

type Valor = string | number | null;

/**
 * Limita lo que se puede escribir en un campo según una expresión regular. Con `decimal`, muestra
 * la coma decimal y entrega un número al formulario.
 */
@Directive({
  selector: 'input[appFormato]',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => FormatoEntrada),
      multi: true,
    },
  ],
  host: {
    '(beforeinput)': 'antesDeEscribir($event)',
    '(paste)': 'comprobarInsercion($event, $event.clipboardData?.getData("text/plain"))',
    '(drop)': 'comprobarInsercion($event, $event.dataTransfer?.getData("text/plain"))',
    '(input)': 'actualizar($event)',
    '(compositionend)': 'actualizar($event)',
    '(blur)': 'finalizar()',
  },
})
export class FormatoEntrada implements ControlValueAccessor {
  readonly patron = input.required<RegExp>({ alias: 'appFormato' });
  readonly decimal = input(false, { transform: booleanAttribute });
  private readonly campo = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;
  private anterior = '';
  private cambiar: (valor: Valor) => void = () => {};
  private tocar: () => void = () => {};

  /** Muestra en el campo el valor recibido del formulario. */
  writeValue(valor: Valor) {
    const texto = String(valor ?? '');
    this.anterior = this.decimal() ? texto.replace('.', ',') : texto;
    this.campo.value = this.anterior;
  }

  /** Guarda la función con la que Angular recibe los cambios de valor. */
  registerOnChange(cambiar: (valor: Valor) => void) {
    this.cambiar = cambiar;
  }

  /** Guarda la función con la que Angular sabe que el campo fue visitado. */
  registerOnTouched(tocar: () => void) {
    this.tocar = tocar;
  }

  /** Habilita o deshabilita el campo según el estado del formulario. */
  setDisabledState(deshabilitado: boolean) {
    this.campo.disabled = deshabilitado;
  }

  /** Comprueba el texto que se va a escribir antes de que aparezca en el campo. */
  protected antesDeEscribir(evento: InputEvent) {
    if (evento.inputType.startsWith('insert') && !evento.isComposing) {
      this.comprobarInsercion(evento, evento.data);
    }
  }

  /** Cancela la escritura, el pegado o el arrastre si el resultado no cumple el formato. */
  protected comprobarInsercion(evento: Event, texto?: string | null) {
    if (!texto) return;
    const { value, selectionStart, selectionEnd, maxLength } = this.campo;
    const inicio = selectionStart ?? value.length;
    const fin = selectionEnd ?? inicio;
    const nuevo = (value.slice(0, inicio) + texto + value.slice(fin)).normalize();
    if (!this.patron().test(nuevo) || (maxLength >= 0 && nuevo.length > maxLength)) {
      evento.preventDefault();
    }
  }

  /** Valida el contenido y notifica el nuevo valor. Si no es válido, restaura el anterior. */
  protected actualizar(evento: Event) {
    if ((evento as InputEvent).isComposing) return;
    const valor = this.campo.value.normalize();
    const patron = this.patron();
    // Permite borrar un número alfanumérico tras cambiar de pasaporte a cédula.
    const corrigiendo = !patron.test(this.anterior) && valor.length < this.anterior.length;
    if (!patron.test(valor) && !corrigiendo) {
      this.campo.value = this.anterior;
      return;
    }
    if (valor !== this.campo.value) this.campo.value = valor;
    if (valor === this.anterior) return;

    this.anterior = valor;
    // Conserva la coma y los ceros al teclear, pero entrega un número al formulario.
    const numero = /\d/.test(valor) ? Number(valor.replace(',', '.')) : null;
    this.cambiar(this.decimal() ? numero : valor);
  }

  /** Al salir del campo, normaliza el número y lo marca como visitado. */
  protected finalizar() {
    if (this.decimal()) {
      const valor = this.campo.value;
      this.writeValue(/\d/.test(valor) ? Number(valor.replace(',', '.')) : null);
    }
    this.tocar();
  }
}

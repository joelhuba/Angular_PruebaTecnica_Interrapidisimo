import { ChangeDetectorRef, effect, inject, type Signal } from '@angular/core';
import type { AbstractControl, FormGroup } from '@angular/forms';
import { merge } from 'rxjs';

/**
 * Actualiza la vista cuando cambia el estado del formulario, también si el contenedor llama a
 * markAllAsTouched() o reset().
 */
export function observarFormulario(formulario: Signal<FormGroup>) {
  const vista = inject(ChangeDetectorRef);
  effect((limpiar) => {
    const grupo = formulario();
    const eventos = Object.values(grupo.controls).map((control) => control.events);
    const cambios = merge(grupo.events, ...eventos).subscribe(() => vista.markForCheck());
    limpiar(() => cambios.unsubscribe());
  });
}

/** Devuelve el mensaje de error de un control. Los errores de la API tienen prioridad. */
export function mensajeCampo(control: AbstractControl, erroresApi?: readonly string[]): string {
  if (erroresApi?.length) return erroresApi[0];
  if (!control.touched || control.valid) return '';
  if (control.hasError('required')) return 'Este campo es obligatorio.';
  if (control.hasError('positivo')) return 'Ingrese un valor mayor que cero.';
  if (control.hasError('maxlength')) {
    return `Máximo ${control.getError('maxlength').requiredLength} caracteres.`;
  }
  return '';
}

import { FormControl, FormGroup, Validators } from '@angular/forms';

// Se admiten estados intermedios al escribir, como "0," o "1.".
export const medida = /^\d{0,6}(?:[.,]\d{0,3})?$/;
export const importe = /^\d{0,16}(?:[.,]\d{0,2})?$/;

/** Crea un control numérico obligatorio, positivo y con la precisión indicada. */
function cantidad(patron: RegExp) {
  return new FormControl<number | null>(null, [
    Validators.required,
    (control) => {
      const valor = control.value;
      if (valor === null) return null;
      if (!Number.isFinite(valor) || valor <= 0) return { positivo: true };
      return patron.test(String(valor)) ? null : { precision: true };
    },
  ]);
}

/** Crea el formulario del paquete con sus validaciones. */
export function crearFormularioPaquete() {
  return new FormGroup({
    peso: cantidad(medida),
    largo: cantidad(medida),
    ancho: cantidad(medida),
    alto: cantidad(medida),
    valorDeclarado: cantidad(importe),
  });
}

/** Tipo del formulario del paquete. */
export type FormularioPaquete = ReturnType<typeof crearFormularioPaquete>;

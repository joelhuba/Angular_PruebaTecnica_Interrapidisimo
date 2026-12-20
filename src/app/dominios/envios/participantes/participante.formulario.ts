import { FormControl, FormGroup, Validators } from '@angular/forms';
import { tiposDocumento, type TipoDocumento } from '../enumeraciones/tipo-documento.enum';

export const letras = /^\p{L}*$/u;
export const digitos = /^[0-9]*$/;
export const pasaporte = /^[a-zA-Z0-9]*$/;
export const direccion = /^[\p{L}0-9 #\-]*$/u;

/** Crea el control de un nombre o apellido: solo letras y máximo 80 caracteres. */
function nombre(obligatorio: boolean) {
  const validators = [Validators.pattern(letras), Validators.maxLength(80)];
  if (obligatorio) validators.push(Validators.required);
  return new FormControl('', { nonNullable: true, validators });
}

/** Crea el formulario de un participante y valida el documento según su tipo. */
export function crearFormularioParticipante() {
  const tipoDocumento = new FormControl<TipoDocumento>('CC', {
    nonNullable: true,
    validators: [
      Validators.required,
      (control) => (tiposDocumento.includes(control.value) ? null : { tipoDocumento: true }),
    ],
  });
  const numeroDocumento = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.maxLength(30)],
  });

  return new FormGroup(
    {
      tipoDocumento,
      numeroDocumento,
      primerNombre: nombre(true),
      segundoNombre: nombre(false),
      primerApellido: nombre(true),
      segundoApellido: nombre(false),
      idCiudad: new FormControl<number | null>(null, [
        Validators.required,
        Validators.min(1),
        Validators.pattern(/^[0-9]+$/),
      ]),
      telefono: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.pattern(digitos), Validators.maxLength(20)],
      }),
      direccion: new FormControl('', {
        nonNullable: true,
        validators: [
          Validators.required,
          Validators.maxLength(200),
          Validators.pattern(direccion),
          Validators.pattern(/[\p{L}0-9]/u),
        ],
      }),
    },
    {
      // Cambiar el tipo vuelve a comprobar el número sin borrar lo escrito por el operador.
      validators: () => {
        const patron = tipoDocumento.value === 'Pasaporte' ? pasaporte : digitos;
        return patron.test(numeroDocumento.value) ? null : { documentoInvalido: true };
      },
    },
  );
}

/** Tipo del formulario de un participante. */
export type FormularioParticipante = ReturnType<typeof crearFormularioParticipante>;

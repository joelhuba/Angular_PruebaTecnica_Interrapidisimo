import { TestBed } from '@angular/core/testing';
import { DatosParticipante } from './datos-participante';
import { crearFormularioParticipante } from './participante.formulario';

function participanteValido() {
  const formulario = crearFormularioParticipante();
  formulario.patchValue({
    numeroDocumento: '001234567',
    primerNombre: 'Ángela',
    primerApellido: 'Muñoz',
    telefono: '3101234567',
    idCiudad: 11001,
    direccion: 'Calle 12 # 3-45',
  });
  return formulario;
}

describe('Datos del participante', () => {
  it('conserva los ceros del documento y permite tildes, ñ y nombres opcionales vacíos', () => {
    const formulario = participanteValido();
    expect(formulario.valid).toBe(true);
    expect(formulario.getRawValue()).toMatchObject({
      numeroDocumento: '001234567',
      segundoNombre: '',
      segundoApellido: '',
    });
  });

  it.each([
    ['primerNombre', 'Ana3'],
    ['segundoNombre', 'María Luz'],
    ['primerApellido', ''],
    ['segundoApellido', 'O!'],
    ['direccion', ' # - '],
    ['direccion', 'Cra. 34'],
    ['telefono', '310 234'],
    ['telefono', '+57310'],
    ['telefono', '٣٢١'],
  ] as const)('rechaza el valor %s con formato inválido (%s)', (clave, valor) => {
    const formulario = participanteValido();
    formulario.controls[clave].setValue(valor);
    expect(formulario.invalid).toBe(true);
  });

  it('revalida el número al cambiar de pasaporte a un documento numérico', () => {
    const formulario = participanteValido();
    formulario.patchValue({ tipoDocumento: 'Pasaporte', numeroDocumento: 'AB123' });
    expect(formulario.valid).toBe(true);
    for (const tipo of ['CC', 'CE', 'NIT'] as const) {
      formulario.controls.tipoDocumento.setValue(tipo);
      expect(formulario.hasError('documentoInvalido')).toBe(true);
    }
    formulario.controls.numeroDocumento.setValue('0123');
    expect(formulario.valid).toBe(true);
  });

  it('impide caracteres inválidos al teclear, pegar y arrastrar y refleja los errores de la API', () => {
    const formulario = participanteValido();
    const vista = TestBed.createComponent(DatosParticipante);
    vista.componentRef.setInput('formulario', formulario);
    vista.componentRef.setInput('prefijo', 'destinatario');
    vista.componentRef.setInput('ciudades', [{ idCiudad: 11001, nombre: 'Bogotá' }]);
    vista.componentRef.setInput('errores', { telefono: ['Revise el teléfono.'] });
    vista.detectChanges();
    const elemento = vista.nativeElement as HTMLElement;
    const nombre = elemento.querySelector<HTMLInputElement>('#destinatario-primerNombre')!;
    const tecla = new InputEvent('beforeinput', {
      inputType: 'insertText',
      data: '9',
      cancelable: true,
    });
    nombre.dispatchEvent(tecla);
    expect(tecla.defaultPrevented).toBe(true);
    for (const tipo of ['paste', 'drop']) {
      const evento = new Event(tipo, { cancelable: true });
      Object.defineProperty(evento, tipo === 'paste' ? 'clipboardData' : 'dataTransfer', {
        value: { getData: () => 'Nombre42' },
      });
      nombre.dispatchEvent(evento);
      expect(evento.defaultPrevented).toBe(true);
    }
    expect(elemento.querySelector('#destinatario-telefono-error')?.textContent).toContain(
      'Revise el teléfono.',
    );
  });
});

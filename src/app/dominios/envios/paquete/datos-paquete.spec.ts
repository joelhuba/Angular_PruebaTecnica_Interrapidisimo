import { TestBed } from '@angular/core/testing';
import { DatosPaquete } from './datos-paquete';
import { crearFormularioPaquete } from './paquete.formulario';

describe('Datos del paquete', () => {
  it('exige valores positivos con la escala de la API y delega los topes a la liquidación', () => {
    const formulario = crearFormularioPaquete();
    expect(formulario.invalid).toBe(true);
    formulario.setValue({
      peso: 4.125,
      largo: 1.5,
      ancho: 1,
      alto: 1,
      valorDeclarado: 1_800_000.05,
    });
    expect(formulario.valid).toBe(true);
    formulario.setValue({
      peso: -4,
      largo: 0,
      ancho: 1_000_000,
      alto: 0.0001,
      valorDeclarado: 99.999,
    });
    for (const control of Object.values(formulario.controls)) {
      expect(control.invalid).toBe(true);
    }
  });

  it('admite punto o coma, preserva los decimales mientras se escribe y restablece el campo', () => {
    const formulario = crearFormularioPaquete();
    const vista = TestBed.createComponent(DatosPaquete);
    vista.componentRef.setInput('formulario', formulario);
    vista.detectChanges();
    const elemento = vista.nativeElement as HTMLElement;
    const campo = elemento.querySelector<HTMLInputElement>('#paquete-largo')!;
    function escribir(valor: string) {
      campo.value = valor;
      campo.dispatchEvent(new Event('input'));
    }

    escribir('0,');
    expect(campo.value).toBe('0,');
    escribir('0,40');
    expect(campo.value).toBe('0,40');
    expect(formulario.controls.largo.value).toBe(0.4);
    escribir('0.125');
    expect(formulario.controls.largo.value).toBe(0.125);
    escribir('0.1254');
    expect(campo.value).toBe('0.125');
    escribir('1e2');
    expect(formulario.controls.largo.value).toBe(0.125);

    formulario.reset();
    expect(campo.value).toBe('');
    expect(formulario.controls.largo.value).toBeNull();
    formulario.markAllAsTouched();
    vista.detectChanges();
    expect(campo.getAttribute('aria-invalid')).toBe('true');
    expect(elemento.querySelector('#paquete-largo-error')?.textContent).toContain('obligatorio');
  });
});

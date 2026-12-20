import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideHttpClient } from '@angular/common/http';
import { routes } from './app.routes';

describe('Rutas del operador', () => {
  it('protege las pantallas de negocio y conserva la ruta de regreso', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes), provideHttpClient()] });
    const navegador = await RouterTestingHarness.create();
    const router = TestBed.inject(Router);
    for (const ruta of [
      '/envios/registro',
      '/envios/resultado/1000001',
      '/reportes/ventas',
      '/documentos/guia/1000001',
      '/documentos/factura/1000001',
    ]) {
      await navegador.navigateByUrl(ruta);
      expect(router.url.split('?')[0]).toBe('/inicio-sesion');
      expect(router.parseUrl(router.url).queryParams['volver']).toBe(ruta);
      expect(navegador.routeNativeElement?.querySelector('input[type="password"]')).toBeTruthy();
    }
  });
});

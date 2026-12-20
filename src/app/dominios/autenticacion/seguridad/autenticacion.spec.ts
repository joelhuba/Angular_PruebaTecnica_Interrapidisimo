import {
  HttpClient,
  HttpErrorResponse,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  CanActivateFn,
  provideRouter,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { environment } from '../../../../environments/environment';
import { Api } from '../../../nucleo/configuraciones/api';
import { ErrorApi } from '../../../nucleo/excepciones/error-api';
import { erroresInterceptor } from '../../../nucleo/interceptores/errores.interceptor';
import { AutenticacionApi } from '../acceso-datos/autenticacion-api.servicio';
import { SesionEstado } from '../sesion/sesion.estado';
import { autenticacionGuard, invitadoGuard } from './autenticacion.guard';
import { tokenInterceptor } from './token.interceptor';

describe('Autenticación y protección de las peticiones', () => {
  let router: Router;
  let sesion: SesionEstado;
  let http: HttpTestingController;
  let api: Api;

  const ventas = environment.api + '/reportes/ventas';
  const login = environment.api + '/autenticacion/login';
  const destino = '/reportes/ventas?remesa=1000001';

  const credenciales = (token = 'token-sesion', vigencia = 60_000) => ({
    token,
    usuario: 'operador',
    expiraEn: new Date(Date.now() + vigencia).toISOString(),
  });

  function activar(guarda: CanActivateFn) {
    return TestBed.runInInjectionContext(() =>
      guarda({} as ActivatedRouteSnapshot, { url: destino } as RouterStateSnapshot),
    );
  }

  // Una instancia nueva equivale a recargar la página.
  const recargar = () => TestBed.runInInjectionContext(() => new SesionEstado());

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([erroresInterceptor, tokenInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    router = TestBed.inject(Router);
    sesion = TestBed.inject(SesionEstado);
    http = TestBed.inject(HttpTestingController);
    api = TestBed.inject(Api);
    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    sessionStorage.clear();
    http.verify();
  });

  it('conserva el destino solicitado al dirigir al visitante al inicio de sesión', () => {
    expect(activar(invitadoGuard)).toBe(true);
    const redireccion = activar(autenticacionGuard);
    expect(redireccion).toBeInstanceOf(UrlTree);
    expect((redireccion as UrlTree).queryParams['volver']).toBe(destino);
    expect(redireccion.toString()).toMatch(/^\/inicio-sesion\?/);
  });

  it('permite entrar con sesión vigente y evita mostrar de nuevo el formulario de acceso', () => {
    sesion.iniciar(credenciales());
    expect(activar(autenticacionGuard)).toBe(true);
    expect(activar(invitadoGuard).toString()).toBe('/envios/registro');
  });

  it('vence al cumplirse el plazo y reemplaza la URL protegida en el historial', () => {
    sesion.iniciar(credenciales());
    vi.advanceTimersByTime(59_999);
    expect(sesion.tokenVigente()).toBe('token-sesion');
    vi.advanceTimersByTime(1);
    expect(sesion.tokenVigente()).toBeNull();
    expect(sesion.usuario()).toBe('');
    expect(sesion.expirada()).toBe(true);
    expect(router.navigateByUrl).toHaveBeenCalledWith('/inicio-sesion', { replaceUrl: true });
    expect(activar(autenticacionGuard)).toBeInstanceOf(UrlTree);
  });

  it('conserva la sesión al recargar sin ampliar su vencimiento', () => {
    sesion.iniciar(credenciales());
    vi.advanceTimersByTime(40_000);
    const recargada = recargar();
    expect(recargada.tokenVigente()).toBe('token-sesion');
    expect(recargada.usuario()).toBe('operador');
    vi.advanceTimersByTime(20_000);
    expect(recargada.tokenVigente()).toBeNull();
    expect(recargada.expirada()).toBe(true);
    expect(recargar().tokenVigente()).toBeNull();
  });

  it('no recupera la sesión después de cerrarla', () => {
    sesion.iniciar(credenciales());
    sesion.cerrar();
    expect(recargar().tokenVigente()).toBeNull();
  });

  it.each(['no es JSON', 'null', '{}', JSON.stringify(credenciales('vencido', -1))])(
    'descarta al recargar los datos guardados no válidos: %s',
    (guardado) => {
      sesion.iniciar(credenciales());
      const clave = sessionStorage.key(0)!;
      sessionStorage.setItem(clave, guardado);
      expect(recargar().tokenVigente()).toBeNull();
      expect(sessionStorage.length).toBe(0);
    },
  );

  it('impide entrar con un token vencido aunque el navegador haya pausado el temporizador', () => {
    sesion.iniciar(credenciales());
    vi.setSystemTime(Date.now() + 61_000);
    expect(sesion.tokenVigente()).toBeNull();
    expect(activar(autenticacionGuard)).toBeInstanceOf(UrlTree);
  });

  it('el cierre voluntario cancela el vencimiento pendiente y limpia el usuario', () => {
    sesion.iniciar(credenciales());
    sesion.cerrar();
    vi.advanceTimersByTime(60_000);
    expect(sesion.expirada()).toBe(false);
    expect(sesion.usuario()).toBe('');
    expect(sesion.tokenVigente()).toBeNull();
    expect(router.navigateByUrl).toHaveBeenCalledTimes(1);
    expect(router.navigateByUrl).toHaveBeenCalledWith('/inicio-sesion', { replaceUrl: true });
  });

  it.each([
    { token: '' },
    { token: '   ' },
    { usuario: '' },
    { usuario: '  ' },
    { expiraEn: 'fecha no válida' },
    { expiraEn: '2000-01-01T00:00:00Z' },
  ])('rechaza la respuesta de sesión inválida %j', (cambios) => {
    expect(() => sesion.iniciar({ ...credenciales(), ...cambios })).toThrow(/sesión/i);
    expect(sesion.tokenVigente()).toBeNull();
    expect(sesion.usuario()).toBe('');
  });

  it.each([
    { operacionExitosa: true, resultado: null },
    { operacionExitosa: false, resultado: credenciales() },
  ])(
    'rechaza un login incoherente con HTTP 200 y operacionExitosa=$operacionExitosa',
    async (datos) => {
      const acceso = TestBed.inject(AutenticacionApi);
      const respuesta = firstValueFrom(acceso.iniciarSesion('operador', 'clave'));
      const peticion = http.expectOne({ url: login, method: 'POST' });
      expect(peticion.request.body).toEqual({ usuario: 'operador', contrasena: 'clave' });
      peticion.flush({ ...datos, mensaje: '', errores: [] });
      await expect(respuesta).rejects.toBeInstanceOf(ErrorApi);
      expect(sesion.tokenVigente()).toBeNull();
    },
  );

  it('permite iniciar sesión de nuevo tras expirar y retira el aviso de vencimiento', async () => {
    sesion.iniciar(credenciales('anterior', 1_000));
    vi.advanceTimersByTime(1_000);
    expect(sesion.expirada()).toBe(true);
    const respuesta = firstValueFrom(
      TestBed.inject(AutenticacionApi).iniciarSesion('operador', 'clave'),
    );
    const peticion = http.expectOne(login);
    expect(peticion.request.headers.has('Authorization')).toBe(false);
    peticion.flush({
      operacionExitosa: true,
      mensaje: '',
      errores: [],
      resultado: credenciales('nueva'),
    });
    sesion.iniciar(await respuesta);
    expect(sesion.expirada()).toBe(false);
    expect(sesion.usuario()).toBe('operador');
    expect(sesion.tokenVigente()).toBe('nueva');
  });

  it('el login omite el JWT y un 401 por credenciales incorrectas no vence la sesión', async () => {
    sesion.iniciar(credenciales());
    const respuesta = firstValueFrom(
      TestBed.inject(AutenticacionApi).iniciarSesion('otro', 'clave'),
    );
    const peticion = http.expectOne(login);
    expect(peticion.request.headers.has('Authorization')).toBe(false);
    peticion.flush(
      { mensaje: 'Credenciales inválidas' },
      { status: 401, statusText: 'Unauthorized' },
    );
    await expect(respuesta).rejects.toMatchObject({
      estado: 401,
      message: 'Credenciales inválidas',
    });
    expect(sesion.tokenVigente()).toBe('token-sesion');
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('envía el JWT a la API y cierra la sesión si se rechaza el token vigente', async () => {
    sesion.iniciar(credenciales());
    const respuesta = firstValueFrom(api.get('reportes/ventas'));
    const peticion = http.expectOne(ventas);
    expect(peticion.request.headers.get('Authorization')).toBe('Bearer token-sesion');
    peticion.flush({ detail: 'Sesión vencida' }, { status: 401, statusText: 'Unauthorized' });
    await expect(respuesta).rejects.toMatchObject({ estado: 401, message: 'Sesión vencida' });
    expect(sesion.tokenVigente()).toBeNull();
    expect(sesion.expirada()).toBe(true);
    expect(router.navigateByUrl).toHaveBeenCalledWith('/inicio-sesion', { replaceUrl: true });
  });

  it('un 401 tardío y el temporizador previo no invalidan la nueva sesión', async () => {
    sesion.iniciar(credenciales('anterior', 1_000));
    const respuesta = firstValueFrom(api.get('reportes/ventas'));
    const peticion = http.expectOne(ventas);
    sesion.iniciar(credenciales('nueva'));
    peticion.flush({}, { status: 401, statusText: 'Unauthorized' });
    await expect(respuesta).rejects.toBeInstanceOf(ErrorApi);
    vi.advanceTimersByTime(1_000);
    expect(sesion.tokenVigente()).toBe('nueva');
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it.each(['https://externo.example/api/v1/ventas', environment.api + '0/ventas'])(
    'omite el JWT y conserva el error HTTP original de %s',
    async (url) => {
      sesion.iniciar(credenciales());
      const respuesta = firstValueFrom(TestBed.inject(HttpClient).get(url));
      const peticion = http.expectOne(url);
      expect(peticion.request.headers.has('Authorization')).toBe(false);
      peticion.flush({}, { status: 401, statusText: 'Unauthorized' });
      await expect(respuesta).rejects.toBeInstanceOf(HttpErrorResponse);
      expect(sesion.tokenVigente()).toBe('token-sesion');
      expect(router.navigateByUrl).not.toHaveBeenCalled();
    },
  );

  it('conserva los errores por campo y el total actualizado cuando cambia la tarifa', async () => {
    sesion.iniciar(credenciales());
    const campos = { 'paquete.peso': ['El peso debe ser un número.'] };
    const invalida = firstValueFrom(api.post('envios', {}));
    http
      .expectOne(environment.api + '/envios')
      .flush(
        { mensaje: 'Revise los campos.', errors: campos },
        { status: 400, statusText: 'Bad Request' },
      );
    await expect(invalida).rejects.toMatchObject({ estado: 400, campos });
    const conflicto = firstValueFrom(api.post('envios', {}));
    http
      .expectOne(environment.api + '/envios')
      .flush(
        { detail: 'Tarifa modificada', totalActual: 60_095 },
        { status: 409, statusText: 'Conflict' },
      );
    await expect(conflicto).rejects.toMatchObject({ estado: 409, totalActual: 60_095 });
    expect(sesion.tokenVigente()).toBe('token-sesion');
  });

  it('explica el fallo de conexión y permite reintentar sin cerrar la sesión', async () => {
    sesion.iniciar(credenciales());
    const respuesta = firstValueFrom(api.get('reportes/ventas'));
    http.expectOne(ventas).error(new ProgressEvent('error'));
    await expect(respuesta).rejects.toMatchObject({
      estado: 0,
      message: expect.stringContaining('conectar'),
    });
    expect(sesion.tokenVigente()).toBe('token-sesion');
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });
});

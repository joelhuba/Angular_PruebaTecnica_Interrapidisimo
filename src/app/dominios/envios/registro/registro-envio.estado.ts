import { computed, DestroyRef, effect, inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { forkJoin, fromEvent, map, switchMap, timer } from 'rxjs';
import { ErrorApi } from '../../../nucleo/excepciones/error-api';
import { EnvioApi } from '../acceso-datos/envio-api.servicio';
import { calcularLiquidacion, calcularVolumen } from '../liquidacion/calcular-liquidacion';
import { Ciudad } from '../modelos/ciudad.modelo';
import { Liquidacion } from '../modelos/liquidacion.modelo';
import { ParametrosTarifarios } from '../modelos/parametro-tarifario.modelo';
import { Paquete } from '../modelos/paquete.modelo';
import { crearFormularioPaquete } from '../paquete/paquete.formulario';
import { crearFormularioParticipante } from '../participantes/participante.formulario';

/**
 * Estado y operaciones de la página de registro. Coordina el formulario, la estimación inmediata,
 * la cotización del servidor y la venta.
 */
@Injectable()
export class RegistroEnvioEstado {
  private readonly api = inject(EnvioApi);
  private readonly router = inject(Router);
  private readonly ciclo = inject(DestroyRef);
  readonly formulario = new FormGroup({
    remitente: crearFormularioParticipante(),
    destinatario: crearFormularioParticipante(),
    paquete: crearFormularioPaquete(),
  });
  readonly controles = this.formulario.controls;
  readonly ciudades = signal<Ciudad[]>([]);
  readonly parametros = signal<ParametrosTarifarios | null>(null);
  private readonly tieneTarifas = computed(() => this.parametros() !== null);
  readonly guardando = signal(false);
  readonly cargando = signal(false);
  readonly cargaFallida = signal('');
  readonly errorVenta = signal('');
  readonly cambioTarifa = signal(false);
  readonly campos = signal<Record<string, string[]>>({});
  readonly verificando = signal(false);
  readonly errorCotizacion = signal('');

  /** Cotización confirmada por el servidor. Se descarta al modificar el paquete. */
  private readonly confirmada = signal<Liquidacion | null>(null);

  /** Contador que obliga a solicitar una nueva cotización al incrementarse. */
  private readonly revision = signal(0);

  /** Valores actuales del paquete convertidos en señal. */
  private readonly entrada = toSignal(
    this.controles.paquete.valueChanges.pipe(map(() => this.controles.paquete.getRawValue())),
    { initialValue: this.controles.paquete.getRawValue() },
  );

  /** Volumen del paquete, o `null` mientras falten medidas. */
  readonly volumen = computed(() => {
    const { largo, ancho, alto } = this.entrada();
    if (!largo || !ancho || !alto) return null;
    try {
      return calcularVolumen({ largo, ancho, alto });
    } catch {
      return null;
    }
  });

  /** Paquete completo y válido, o `null` si aún no se puede cotizar. */
  private readonly paquete = computed<Paquete | null>(() => {
    const { largo, ancho, alto, peso, valorDeclarado } = this.entrada();
    return this.controles.paquete.valid && largo && ancho && alto && peso && valorDeclarado
      ? { largo, ancho, alto, peso, valorDeclarado }
      : null;
  });

  /** Liquidación calculada en el navegador, junto con su posible error. */
  private readonly estimacion = computed(() => {
    const paquete = this.paquete();
    const tarifas = this.parametros();
    if (!paquete || !tarifas) return { datos: null, error: '' };
    try {
      return { datos: calcularLiquidacion(paquete, tarifas), error: '' };
    } catch (error) {
      return { datos: null, error: (error as Error).message };
    }
  });

  /** Liquidación visible: la del servidor o, mientras llega, la estimada. */
  readonly liquidacion = computed(() => this.confirmada() ?? this.estimacion().datos);

  /** Motivo por el que no se puede vender el envío, o texto vacío. */
  readonly rechazo = computed(
    () => this.errorCotizacion() || (this.confirmada() ? '' : this.estimacion().error),
  );

  /** Indica si hay una cotización confirmada y se puede registrar la venta. */
  readonly lista = computed(
    () => !!this.confirmada() && !this.rechazo() && !this.verificando() && !this.guardando(),
  );

  /**
   * Carga los datos iniciales, limpia los errores al editar, actualiza las tarifas al volver a la
   * ventana y solicita la cotización cuando el paquete es válido.
   */
  constructor() {
    this.cargar();
    this.formulario.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.campos.set({});
      this.errorVenta.set('');
    });
    this.controles.paquete.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.cambioTarifa.set(false);
      this.confirmada.set(null);
      this.errorCotizacion.set('');
    });
    fromEvent(window, 'focus')
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        if (!this.guardando() && this.parametros()) this.actualizar();
      });
    // El cálculo local responde al tecleo. Cancelamos la petición anterior al editar el paquete.
    effect((alLimpiar) => {
      const paquete = this.paquete();
      this.revision();
      const disponibles = this.tieneTarifas();
      this.confirmada.set(null);
      this.errorCotizacion.set('');
      this.verificando.set(!!paquete && disponibles);
      if (!paquete || !disponibles) return;
      const peticion = timer(320)
        .pipe(switchMap(() => this.api.cotizar(paquete)))
        .subscribe({
          next: (datos) => {
            this.confirmada.set(datos);
            this.verificando.set(false);
            if (this.estimacion().datos?.total !== datos.total) this.refrescarParametros();
          },
          error: (error: ErrorApi) => {
            this.verificando.set(false);
            this.errorCotizacion.set(error.message);
            if (error.estado === 422) this.refrescarParametros();
          },
        });
      alLimpiar(() => peticion.unsubscribe());
    });
  }

  /** Consulta las ciudades y los parámetros necesarios para usar el formulario. */
  cargar() {
    if (this.cargando()) return;
    this.cargando.set(true);
    this.cargaFallida.set('');
    forkJoin({ ciudades: this.api.ciudades(), tarifas: this.api.parametros() })
      .pipe(takeUntilDestroyed(this.ciclo))
      .subscribe({
        next: ({ ciudades, tarifas }) => {
          this.ciudades.set(ciudades);
          this.parametros.set(tarifas);
          this.cargando.set(false);
        },
        error: (error: ErrorApi) => {
          this.cargando.set(false);
          this.cargaFallida.set(error.message);
        },
      });
  }

  /** Vuelve a consultar los parámetros tarifarios. */
  private refrescarParametros() {
    this.api
      .parametros()
      .pipe(takeUntilDestroyed(this.ciclo))
      .subscribe({
        next: (tarifas) => this.parametros.set(tarifas),
        error: (error: ErrorApi) => this.errorCotizacion.set(error.message),
      });
  }

  /** Descarta la cotización actual y solicita una nueva con las tarifas vigentes. */
  actualizar() {
    this.confirmada.set(null);
    this.revision.update((valor) => valor + 1);
    this.refrescarParametros();
  }

  /**
   * Obtiene los errores de la API que pertenecen a una sección del formulario.
   *
   * @param grupo Nombre de la sección: remitente, destinatario o paquete.
   * @returns Mensajes agrupados por el nombre del campo.
   */
  erroresDe(grupo: string) {
    const prefijo = grupo + '.';
    return Object.fromEntries(
      Object.entries(this.campos())
        .filter(([clave]) => clave.startsWith(prefijo))
        .map(([clave, mensajes]) => [clave.slice(prefijo.length), mensajes]),
    );
  }

  /**
   * Registra la venta con el total cotizado y abre la confirmación. Si la tarifa cambió, pide
   * revisar la nueva cotización.
   */
  registrar() {
    if (this.guardando()) return;
    this.formulario.markAllAsTouched();
    const { remitente, destinatario } = this.formulario.getRawValue();
    const paquete = this.paquete();
    const cotizacion = this.confirmada();
    if (this.formulario.invalid || !remitente.idCiudad || !destinatario.idCiudad) {
      this.errorVenta.set('Revisa los campos marcados antes de confirmar la venta.');
      return;
    }
    if (!this.lista() || !paquete || !cotizacion) return;

    this.errorVenta.set('');
    this.guardando.set(true);
    this.api
      .registrar({
        remitente: { ...remitente, idCiudad: remitente.idCiudad },
        destinatario: { ...destinatario, idCiudad: destinatario.idCiudad },
        paquete,
        totalEsperado: cotizacion.total,
      })
      .pipe(takeUntilDestroyed(this.ciclo))
      .subscribe({
        next: (envio) =>
          void this.router.navigate(['/envios/resultado', envio.numeroRemesa], {
            replaceUrl: true,
          }),
        error: (error: ErrorApi) => {
          this.guardando.set(false);
          if (error.estado === 409) {
            this.cambioTarifa.set(true);
            this.actualizar();
            return;
          }
          if (error.estado === 422) this.actualizar();
          this.campos.set(error.campos);
          this.errorVenta.set(error.message);
        },
      });
  }
}

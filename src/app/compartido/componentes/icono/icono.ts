import { Component, effect, ElementRef, inject, input } from '@angular/core';
import {
  createElement,
  Printer,
  ArrowLeft,
  Search,
  X,
  RefreshCw,
  Package,
  FileText,
  ChevronLeft,
  ChevronRight,
  Plus,
  Inbox,
  Eye,
  EyeOff,
  LockKeyhole,
  UserRound,
  ArrowRight,
  LogOut,
  ChartColumn,
  PackagePlus,
  UserRoundCheck,
  MapPin,
  ReceiptText,
  Check,
  CircleCheck,
  Truck,
  CircleAlert,
  ShieldCheck,
  Calculator,
  PackageCheck,
  ArrowUpRight,
  LoaderCircle,
  RotateCcw,
  Send,
  Box,
} from 'lucide';

/** Iconos disponibles y su equivalente en Lucide. */
const iconos = {
  printer: Printer,
  'arrow-left': ArrowLeft,
  search: Search,
  x: X,
  'refresh-cw': RefreshCw,
  package: Package,
  'file-text': FileText,
  'chevron-left': ChevronLeft,
  'chevron-right': ChevronRight,
  plus: Plus,
  inbox: Inbox,
  eye: Eye,
  'eye-off': EyeOff,
  'lock-keyhole': LockKeyhole,
  'user-round': UserRound,
  'arrow-right': ArrowRight,
  'log-out': LogOut,
  'chart-column': ChartColumn,
  'package-plus': PackagePlus,
  'user-round-check': UserRoundCheck,
  'map-pin': MapPin,
  'receipt-text': ReceiptText,
  check: Check,
  'circle-check': CircleCheck,
  truck: Truck,
  'circle-alert': CircleAlert,
  'shield-check': ShieldCheck,
  calculator: Calculator,
  'package-check': PackageCheck,
  'arrow-up-right': ArrowUpRight,
  'loader-circle': LoaderCircle,
  'rotate-ccw': RotateCcw,
  send: Send,
  box: Box,
};

/** Muestra un icono SVG decorativo, oculto para los lectores de pantalla. */
@Component({
  selector: 'app-icono',
  host: { 'aria-hidden': 'true' },
  styles: ':host { display:inline-flex; flex:none; vertical-align:middle; }',
  template: '',
})
export class Icono {
  readonly nombre = input.required<keyof typeof iconos>();
  readonly tamano = input(20);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);

  /** Vuelve a dibujar el SVG cuando cambia el nombre o el tamaño. */
  constructor() {
    effect(() => {
      const lado = String(this.tamano());
      const svg = createElement(iconos[this.nombre()], {
        width: lado,
        height: lado,
        'stroke-width': '1.85',
      });
      this.elemento.nativeElement.replaceChildren(svg);
    });
  }
}

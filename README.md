# Inter Rapidísimo · Gestión de envíos

Frontend de la prueba técnica en Angular 22 con componentes standalone, TypeScript estricto, Signals y SCSS. Permite iniciar sesión, cotizar y registrar un envío, imprimir la guía y la factura del remitente y reimprimirlas desde el reporte de ventas.

## Ejecución local

Clone este repositorio y [el backend](https://github.com/joelhuba/DOTNET_Servicios_Hex_PruebaTecnicaInterrapidisimo_) en la misma carpeta, conservando sus nombres. Abra dos terminales de PowerShell en la carpeta del frontend. Use la primera para la API y la segunda para Angular.

### 1. API y base de datos

Se necesitan el SDK de .NET 10 y MySQL 8.0 u 8.4. Si usa Docker, siga primero los [pasos para iniciar MySQL](https://github.com/joelhuba/DOTNET_Servicios_Hex_PruebaTecnicaInterrapidisimo_#ejecución-local-con-mysql) desde la carpeta del backend en otra terminal.

En `PruebaTecnica.Api/.env` del backend, complete `User ID` y `Password` en `ConnectionStrings__Logistica` con sus credenciales de MySQL. Para crear el operador de prueba en una base nueva, complete también esta línea antes del primer arranque.

```dotenv
DatosIniciales__Contrasena=DemoInter_2026!
```

Desde la primera terminal, inicie la API. La carpeta del backend termina en un guion bajo.

```powershell
Set-Location ..\DOTNET_Servicios_Hex_PruebaTecnicaInterrapidisimo_
dotnet restore .\PruebaTecnica.sln
dotnet run --project .\PruebaTecnica.Api
```

La API aplica las migraciones y carga los datos que falten. Verifique [Swagger](http://localhost:5184/swagger/index.html) y deje la API en ejecución. La API local atiende en `http://localhost:5184/api/v1` y permite el origen `http://localhost:4200`.

### 2. Cliente Angular

Se recomienda Node 24 y npm 10. El proyecto fija Node 24.22.1 como dependencia de desarrollo para los scripts locales y declara esa misma versión en `.nvmrc`. La primera instalación requiere acceso al registro de npm. Utilice los scripts del proyecto para ejecutar la CLI local.

```powershell
npm ci
npm start
```

Abra [la aplicación](http://localhost:4200) e inicie sesión con las credenciales de prueba local del paso 1.

| Usuario | Contraseña de prueba |
| --- | --- |
| `operador` | `DemoInter_2026!` |

Si `operador` ya existía, use su contraseña actual. La carga inicial conserva las cuentas existentes.

### 3. Pruebas y compilación

```powershell
npm test -- --watch=false
npm run build
```

Las pruebas de Angular se ejecutan con Vitest y no requieren MySQL. Cubren formularios, entradas de teclado y pegado, reglas tarifarias, autenticación, guardas, interceptores, cambios de precio al confirmar la venta, reportes y documentos. Para probar la API, consulte la [configuración de las pruebas unitarias y de integración](https://github.com/joelhuba/DOTNET_Servicios_Hex_PruebaTecnicaInterrapidisimo_#pruebas-y-migraciones).

## Recorrido de verificación

1. Inicie sesión y abra **Nuevo envío**. Seleccione ciudades del catálogo y capture los datos de ambas personas. CC, CE y NIT requieren dígitos. El pasaporte admite letras y números.
2. Introduzca las medidas en metros, el peso en kg y el valor declarado en COP. Los valores decimales admiten punto o coma sin separadores de miles.
3. Compruebe los siguientes importes con la configuración inicial.

| Peso | Largo × ancho × alto | Declarado | Volumen | Total con IVA |
| --- | --- | ---: | ---: | ---: |
| 4 kg | 0,4 × 0,3 × 0,2 | $80.000 | 0,024 m³ | $54.085,50 |
| 8 kg | 0,5 × 0,5 × 0,4 | $600.000 | 0,100 m³ | $62.207,25 |
| 15 kg | 1 × 1 × 1 | $1.200.000 | 1,000 m³ | $80.444,00 |

4. Pruebe $1.500.001 o un volumen de 1,21 m³. La confirmación queda bloqueada. Vuelva a un ejemplo válido.
5. **Confirmar venta** guarda la transacción. La primera remesa de una base nueva es 1000001. Las cotizaciones no reservan consecutivos.
6. Abra la remesa y la factura. El botón de impresión abre el diálogo del navegador, que también permite guardar como PDF. Desde **Reporte de ventas** busque por remesa, ciudad o dirección y vuelva a abrir ambos documentos.

## Organización y decisiones

El diseño combina DDD y Feature-First. Se agrupa el código según el flujo de negocio y cada funcionalidad mantiene cerca sus componentes, modelos, validaciones, acceso HTTP, estado y pruebas. Las rutas de negocio se cargan de forma diferida.

| Carpeta dentro de `src/app` | Responsabilidad |
| --- | --- |
| `dominios/autenticacion` | Inicio de sesión, estado con Signals, persistencia en `sessionStorage`, guardas e interceptor JWT. |
| `dominios/envios` | Registro, participantes, paquete, liquidación y confirmación de la venta. |
| `dominios/documentos` | Consulta por remesa y vistas de impresión de la guía y la factura histórica. |
| `dominios/reportes` | Listado de ventas con búsqueda y paginación local. |
| `nucleo` | Cliente HTTP, contrato RespuestaGeneral y traducción de los errores de la API. |
| `compartido` | Controles de entrada, moneda colombiana, iconos y marca. |
| `estructura` | Navegación y distribución común de las pantallas privadas. |

- **Sesión.** Angular guarda el JWT y su vencimiento en `sessionStorage`. Al recargar la misma pestaña, recupera la sesión si sigue vigente. Al cerrar la pestaña se borra la sesión. Si el token expira o la API responde HTTP 401 a una solicitud autenticada de la sesión actual, Angular elimina los datos y vuelve al inicio de sesión. Los errores de credenciales se muestran en la pantalla de acceso.
- **Tarifas.** Los parámetros vienen de `GET /parametros`. Las funciones puras usan decimal.js para redondear importes al centavo. Los Signals mantienen el estado, `computed` recalcula el volumen y la tarifa, y `effect` cancela la cotización pendiente al editar el paquete. El botón de actualización y el regreso a la ventana refrescan los parámetros.
- **Venta.** Solo se habilita la confirmación al recibir una cotización válida de la API. Se envían los datos capturados y `totalEsperado`. El backend vuelve a liquidar. Ante un HTTP 409 se muestra el cambio y se solicita otra confirmación. Los errores HTTP 400 se asocian al campo por la ruta de `errors`.
- **Impresión.** Las vistas consultan los datos históricos de cada remesa y tienen estilos específicos para papel. Cambiar las tarifas no modifica los documentos ya emitidos.

## Despliegue

Publique el contenido de `dist/prueba-tecnica/browser` con HTTPS. Configure el servidor para dirigir `/api/v1` a la API y resolver las rutas del cliente con `index.html` cuando no correspondan a un archivo. Si la API se publica en otro origen, ajuste `src/environments/environment.ts` antes de compilar y autorice el origen del frontend en CORS. La configuración local está en `src/environments/environment.development.ts`. Las credenciales de prueba son para desarrollo.

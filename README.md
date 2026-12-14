# Practia — Frontend

Portal Angular independiente del backend. Angular 21, componentes standalone,
rutas diferidas, formularios, HttpClient, interceptor JWT y diseño adaptable.
Node.js 22.12+ o 24; versiones exactas en package.json y package-lock.json.

## Desarrollo local

```powershell
npm ci
npm start
```

Abrir `http://localhost:4200`. El backend debe estar activo en `http://localhost:8080`.
Cambiar `public/config.json` si su dirección es distinta. Para compilar:

```powershell
npm run build
```

La salida publicable se encuentra en `dist/practia/browser`.

## Ejecutar con Docker

```powershell
docker compose up -d --build
```

Abrir `http://localhost:4200`. La variable `API_BASE_URL` en Compose o en un `.env`
se convierte en `/config.json` al arrancar Nginx. Es la URL que usará el navegador,
por lo tanto no debe ser un nombre de servicio interno como `api-gateway:8080`.

Este proyecto no depende de la red Docker del backend. Se comunica con él por su
URL HTTP(S), igual que un frontend alojado en otro proveedor.

## Desplegar en alojamiento estático

1. Configurar `public/config.json` con la URL HTTPS pública del Gateway, por ejemplo
   `{"apiBaseUrl":"https://api.tu-dominio.edu.pe"}`.
2. Ejecutar `npm ci` y `npm run build`.
3. Publicar **el contenido de `dist/practia/browser`**.
4. Configurar el proveedor para que rutas como `/inicio` sirvan `index.html`.
5. Servir `/config.json` sin caché y configurar `CORS_ALLOWED_ORIGINS` en el backend
   con el origen HTTPS exacto de este frontend.

También es posible cambiar config.json directamente en la salida antes de publicar,
sin recompilar. En alojamiento estático no se ejecuta el script Docker de Nginx:
no basta con definir API_BASE_URL en el panel del proveedor.

El frontend no lleva contraseñas de base de datos, claves privadas ni credenciales
del proveedor de IA. Su configuración de API es información pública.

## Estado inicial

Implementado: login conectado al backend, token en memoria con expiración,
interceptor y guard de autenticación, navegación y pantallas iniciales.
Recargar la página requiere volver a iniciar sesión. No hay refresh token.

Los módulos de expediente, constancia, evaluación, chat, IA y notificaciones tienen
pantallas explícitas de desarrollo pendiente. No muestran datos ficticios como
si fueran trámites reales. Las reglas por rol y los controles de participante y
Escuela se implementarán en cada módulo y, obligatoriamente, en el backend.

El chat usará consulta periódica al estar abierto; esa lógica se desarrollará junto
con su API. La IA es una ayuda del docente y no aprueba ni califica automáticamente.

Referencia de compatibilidad: [Angular](https://angular.dev/reference/versions).

## Sistema visual

Tema Navy on marble, Manrope local e iconos SVG propios. Consulta docs/UI.md para
los estados de interacción, accesibilidad y guía de verificación. El catálogo
visual de los 23 iconos está disponible en /icons/index.html.

## CU01 — Consultar requisitos y formatos

Ruta /requisitos, disponible para estudiantes desde el menú y el inicio.
Incluye consulta por Escuela autenticada, búsqueda sin distinguir tildes o
mayúsculas, estados de carga/error/vacío y descarga mediante HttpClient autenticado.
El catálogo demo muestra seis referencias preliminares y formatos no publicados.
No se han creado formularios institucionales ficticios.

Validación: comprobación de tipos y build de producción; cuatro comprobaciones
en navegador. API y evidencias detalladas en el backend, docs/casos-de-uso/CU01.
Despliegue local actualizado con docker compose up -d --build --no-deps portal-web.

## CU02 — Presentar solicitud de constancia

Ruta /solicitudes/nueva para estudiantes: seis PDFs, asunto y declaración.
El cargo /solicitudes/:id muestra el número de recepción y permite recuperar archivos.
Los enlaces de cargo conservan el destino interno al pasar por el login.
Hasta 10 MB por PDF y 50 MB por envío; los reintentos conservan la clave en memoria.
La selección completa de archivos en navegador quedó pendiente de prueba automatizada;
el envío multipart se verificó por HTTP. Cinco comprobaciones de interfaz fueron correctas.
Detalles: [CU02](src/app/features/solicitudes/README.md).

## CU06 — Revisar requisitos

Secretaría dispone de /secretaria/expedientes y /secretaria/expedientes/:id desde Inicio
y el menú. Incluye filtros, descarga, decisión por documento, motivos y revisión final.
El cargo del estudiante refleja el estado actual. Pruebas y límites en el backend:
docs/casos-de-uso/CU06/README.md. No se modificó TA_2.

## CU07 — Derivar expediente a la Comisión

Secretaría puede derivar desde el expediente conforme. Comisión dispone de
/comision/expedientes y detalle con documentos originales. El cargo del estudiante
muestra la derivación. Accesos desde Inicio y Expedientes según el rol.
No se modificó TA_2; notas de diagramación en el backend, docs/diagramas-pendientes.md.

## CU10 — Asignar docente calificador

Comisión puede buscar y seleccionar docentes activos desde el detalle de un expediente
derivado en /comision/expedientes. La asignación queda registrada y no se sobrescribe.
Evaluación verifica de nuevo los datos al confirmar. Próximo incremento: envío del
informe al calificador (CU11). TA_2 no se modificó.


## CU11 — Derivar informe al docente asignado

La Comisión envía el primer entregable RQ-03 al docente asignado sin volver a adjuntarlo.
El docente lo recibe en /docente/informes y puede descargar el PDF original.
RQ-03 ahora se denomina Informe de prácticas (primer entregable); la estructura
es REF-01, material de consulta, no un adjunto. Cinco unitarias y doce comprobaciones
HTTP esenciales correctas; contenedores actualizados. Documentación y diagramas
pendientes: Practia - Back/docs/casos-de-uso/CU11 y docs/diagramas-pendientes.md.


## CU14 — Revisar informe y registrar observaciones

Docente: Evaluaciones → Revisar informe. Permite descargar el original, registrar un
resumen y adjuntar un PDF con observaciones firmadas declaradas (10 MB). Se conserva
el original; la Comisión consulta la evidencia para CU12. Estado OBSERVADO_DOCENTE;
la autenticidad de la firma no se certifica automáticamente. Cinco unitarias y diez
HTTP esenciales correctas; contenedores actualizados. Detalle y diagramas pendientes:
Practia - Back/docs/casos-de-uso/CU14 y docs/diagramas-pendientes.md.


## CU12 — Formalizar observaciones por la Comisión

Comisión: abrir expediente → Revisión del informe → Formalización. Ratifica la revisión
del docente y su PDF, con nota administrativa opcional, responsable y fecha. Preserva
ambos archivos y cambia el informe a OBSERVACIONES_FORMALIZADAS; la comunicación al
estudiante corresponde al siguiente CU08. Cinco unitarias y diez HTTP esenciales
correctas; contenedores actualizados. Detalle: Practia - Back/docs/casos-de-uso/CU12.
Instrucciones de diagramas: docs/diagramas-pendientes.md. TA_2 no se modifica.


## CU08 — Comunicar observaciones

Secretaría: Comunicar observaciones → pendientes/comunicadas. Estudiante: Mis observaciones.
La comunicación pone el texto y PDF formalizados a disposición del titular en Practia;
conserva originales, responsable y fecha, con reintento sin duplicados. Correo pendiente.
Cinco unitarias y ocho escenarios HTTP esenciales correctos; Docker actualizado.
Detalle: Practia - Back/docs/casos-de-uso/CU08. Diagramas: docs/diagramas-pendientes.md.
TA_2 sin cambios. Siguiente caso: CU04/CU18 Subsanar informe.


## CU04/CU18 — Subsanar informe

Estudiante: Mis observaciones → Subsanar el informe. Envía solo un PDF corregido
(hasta 10 MB), conserva los documentos y el docente, con cargo e historial de versiones.
Secretaría consulta la nueva versión en la bandeja Comunicadas. Estado SUBSANACION_PRESENTADA,
pendiente de remisión Secretaría → Comisión → mismo docente conforme al BPMN. Cinco
unitarias y nueve escenarios HTTP esenciales correctos; Docker actualizado. Detalle:
Practia - Back/docs/casos-de-uso/CU04-CU18. Diagramas: docs/diagramas-pendientes.md. TA_2 sin cambios.


## CU07/CU11 — Remitir informe corregido

Secretaría y Comisión tienen Correcciones pendientes para remitir cada versión al
siguiente actor, conservando el docente. Tras la segunda remisión, Evaluaciones abre
la última versión entregada y conserva las anteriores. Se verificaron dos ciclos:
v1 observada, v2 remitida y revisada, v3 remitida; 5 unitarias y 10 HTTP esenciales
correctos. Docker actualizado. Detalle: Practia - Back/docs/casos-de-uso/CU07-CU11-remisiones.
Diagramas: docs/diagramas-pendientes.md. TA_2 sin cambios. Siguiente caso: CU16 conformidad.


## CU16 — Conformidad del docente

Evaluaciones → Revisar informe → Dar conformidad. Se confirma la última versión
entregada y un comentario opcional, sin PDF adicional; queda CONFORME_DOCENTE,
pendiente de validación CU13. Los originales y resultados previos se conservan.
Cinco unitarias y diez escenarios HTTP esenciales correctos; Docker actualizado.
Detalle: Practia - Back/docs/casos-de-uso/CU16. Diagramas: docs/diagramas-pendientes.md.
TA_2 sin cambios. Siguiente caso: CU13 y luego CU09.


## CU13 — Validación de Comisión

Comisión: Validar informes → revisar conformidad y adjuntar informe firmado (10 MB).
Conserva el original y deja INFORME_VALIDADO; Secretaría consulta Informes validados
y descarga el firmado para continuar CU09. Firmas declaradas, sin certificación automática.
Cinco unitarias y diez HTTP esenciales correctos; Docker actualizado. Detalle:
Practia - Back/docs/casos-de-uso/CU13. Diagramas: docs/diagramas-pendientes.md. TA_2 sin cambios.


### CU09 — Emisión de constancia

Secretaría registra el número oficial y adjunta el PDF definitivo desde Informes validados.
La sección Constancias permite consultar y descargar lo emitido. Requiere requisitos conformes
y validación de Comisión; conserva documentos, versiones y docente. Descarga del estudiante
(CU05) pendiente. Detalle, evidencia e instrucciones de diagramas: backend docs/casos-de-uso/CU09/.
TA_2 no fue modificado.


### CU05 — Mis constancias

El estudiante consulta y descarga sus constancias emitidas desde /constancias y el
cargo de su solicitud. Acceso por titular y Escuela, PDF íntegro y privado, sin
alterar documentos, versiones o la emisión. Sin servicios ni almacenamiento nuevos.
Detalle, pruebas e instrucciones de diagramas en backend docs/casos-de-uso/CU05/.
TA_2 sin cambios. La descarga de estudiante indicada como pendiente en CU09 ya está implementada.


### CU03 — Mis solicitudes y seguimiento

El estudiante abre Expedientes → Mis solicitudes para consultar estado, revisión de
requisitos, docente, observaciones comunicadas e historial administrativo y académico.
Acceso por titular/Escuela; consultas sin mutaciones. Ruta /mis-solicitudes.
Detalle y evidencia en backend docs/casos-de-uso/CU03/. Estado actualizado de todos
los CU en backend docs/estado-casos-de-uso.md. Restan CU19 y CU20–CU22. TA_2 sin cambios.


### CU19 — Chat privado sobre el informe

Estudiante y docente asignado pueden intercambiar texto desde Conversaciones (/chat)
después del envío CU11. Historial con anteriores/novedades, actualización periódica
cada 8 segundos en pantalla visible y reintentos sin duplicar mensajes. Solo participantes
de la misma Escuela; las observaciones formales se mantienen en Revisión. Texto en
PostgreSQL BC03, sin archivos nuevos. Detalle y evidencia: backend docs/casos-de-uso/CU19/.
Diagramas registrados para después; TA_2 sin cambios. Quedan CU20–CU22 y notificaciones.


### CU23 — Gestión de usuarios del personal

ADMINISTRADOR gestiona cuentas de Secretaría/Comisión/Docente de todas las Escuelas
en /admin/usuarios. Crear/editar datos, activar/desactivar y restablecer contraseña.
Casilla Pedir cambiar contraseña al iniciar sesión marcada por defecto y desmarcable;
si está activa debe completarse /cambiar-clave antes de las funciones. Los cambios de
acceso invalidan los JWT anteriores mediante versión y verificación viva del Gateway.
No crea estudiantes ni concede permisos académicos al Administrador. CU24 pendiente.
Demo local: administrador@practia.local con DEMO_PASSWORD del .env, sin exponerla aquí.
Producción: bootstrap explícito, documentado en backend docs/casos-de-uso/CU23/.
Detalle, evidencia e instrucciones guardados; TA_2 sin cambios.


### CU24 y acceso global del Administrador

Registro público /registro desde Login: nombre, Escuela y contraseña propia; el backend
acepta únicamente dominio exacto @untels.edu.pe y fija el rol ESTUDIANTE. No verifica
propiedad del buzón por correo. El Administrador puede operar todos los CU implementados
mediante /admin/operar, seleccionando usuario/Escuela con contexto firmado y auditado,
aviso visible y retorno a su cuenta. Esta ampliación sustituye su restricción académica
inicial. Detalle/pruebas: backend docs/casos-de-uso/CU24/ y CU23/OPERACION-GLOBAL.md.
Diagramas pendientes guardados; TA_2 sin cambios. Quedan CU20–CU22 de IA.


### Requisitos vigentes: cinco adjuntos

La Guía de la Comisión (RQ-04) fue retirada del formulario y de la página de requisitos.
Se adjuntan RQ-01/02/03/05/06; estructura REF-01 como consulta. Documentos históricos
conservados. Detalle/evidencia en backend docs/ajustes/retirar-guia-comision/.


### CU20/CU21/CU22 — Asistente IA por versión

Docente → Asistente de revisión o Revisar informe → Primera revisión con IA. Solicitud,
estados/resultados, selección y texto adaptado; la revisión formal conserva procedencia
de hallazgos cuando el docente la registra con su PDF firmado. Sin aprobación automática.
Proveedor real OpenAI configurable, clave/modelo pendientes: OPENAI_API_KEY y AI_MODEL
en .env del backend y recrear asistencia-ia-service. Sin resultados simulados como reales.
Detalle, activación, límites, pruebas y diagramas: backend docs/casos-de-uso/CU20-CU21-CU22/.
8 unitarias,16 HTTP y1 worker aislado; cero llamadas externas. TA_2 sin cambios.

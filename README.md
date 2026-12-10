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

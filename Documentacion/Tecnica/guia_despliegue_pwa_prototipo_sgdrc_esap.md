# Guía técnica de despliegue PWA del prototipo SGDRC-ESAP

## 1. Objetivo

Esta guía describe la construcción y puesta en ejecución del frontend Angular SSR/PWA y su conexión con la API .NET 10.

## 2. Consideraciones previas

El despliegue requiere:

- Servidor Linux o contenedor compatible con Node.js.
- Servidor .NET 10 compatible con ASP.NET Core.
- URL pública HTTPS para el frontend.
- URL interna o pública para la API.
- Acceso a la base de datos seleccionada.
- Ruta de almacenamiento SMB/UNC o ruta local aprobada por la institución.

La PWA funciona correctamente sobre HTTPS. En ambientes locales puede utilizarse HTTP para pruebas, aunque la instalación y los límites de seguridad varían según el navegador.

## 3. Construcción del frontend

Desde la raíz del proyecto:

```bash
npm install
npm run build
```

El resultado de producción queda en:

```text
dist/app/browser
dist/app/server
```

La aplicación usa el modo SSR definido en `angular.json` y el archivo `src/server.ts` como servidor Express.

## 4. Variables de ejecución Node

Configurar las variables antes de iniciar el servidor:

```env
APP_URL="https://sgdrc-esap.dominio.gov.co"
DOTNET_API_URL="https://api-sgdrc-esap.dominio.gov.co"
PORT=4000
```

| Variable | Obligatoria | Uso |
|---|---|---|
| `APP_URL` | Sí | URL pública del frontend. |
| `DOTNET_API_URL` | Sí | URL base de la API utilizada por el proxy `/api`. |
| `PORT` | Sí | Puerto de escucha del servidor Express/SSR. |

## 5. Inicio del servidor SSR

Ejemplo:

```bash
export APP_URL="https://sgdrc-esap.dominio.gov.co"
export DOTNET_API_URL="https://api-sgdrc-esap.dominio.gov.co"
export PORT=4000

npm run serve:ssr:app
```

El servidor atiende por defecto el frontend en:

```text
http://localhost:4000
```

Debe colocarse detrás de un balanceador o proxy reverso HTTPS para exposición institucional.

## 6. Proxy reverso

El proxy público debe reenviar:

- `/` al servidor Angular SSR en el puerto `4000`.
- `/api/*` al proxy de Angular en el puerto `4000`, no directamente a un archivo estático.
- `/manifest.webmanifest` desde el directorio público construido.
- `/ngsw-worker.js` desde el directorio público construido.

Ejemplo conceptual:

```text
https://sgdrc-esap.dominio.gov.co/
    -> http://127.0.0.1:4000/

https://api-sgdrc-esap.dominio.gov.co/
    -> http://127.0.0.1:63386/
```

El frontend puede resolver ambos dominios mediante `DOTNET_API_URL`. También pueden exponerse ambos servicios bajo el mismo dominio si el proxy mantiene `/api` separado.

## 7. Construcción de la API

```bash
dotnet restore backend/SGDRC.ESAP.slnx
dotnet build backend/SGDRC.ESAP.slnx --configuration Release
dotnet publish backend/src/SGDRC.Api/SGDRC.Api.csproj \
  --configuration Release \
  --output ./artifacts/sgdrc-api
```

Ejecutar el artefacto publicado:

```bash
ASPNETCORE_ENVIRONMENT=Production \
ASPNETCORE_URLS="http://127.0.0.1:63386" \
dotnet ./artifacts/sgdrc-api/SGDRC.Api.dll
```

El puerto y la URL deben ajustarse al entorno institucional.

## 8. Configuración CORS

En `appsettings.Production.json` agregar el origen público:

```json
{
  "Cors": {
    "AllowedOrigins": [
      "https://sgdrc-esap.dominio.gov.co"
    ]
  }
}
```

## 9. PWA

El proyecto incluye:

- `public/manifest.webmanifest`.
- `ngsw-config.json`.
- `@angular/service-worker`.
- Registro de service worker en `src/app/app.config.ts`.

La configuración PWA se activa en las compilaciones que utilizan el service worker definido por Angular.

Verificar después del despliegue:

1. Acceso a `https://dominio/manifest.webmanifest`.
2. Acceso a `https://dominio/ngsw-worker.js`.
3. Registro del service worker desde las herramientas del navegador.
4. Instalación desde Chrome o Edge.
5. Apertura en modo standalone.
6. Actualización automática del caché después de publicar una nueva versión.

## 10. Prueba funcional posterior al despliegue

Realizar una prueba mínima:

```text
1. Abrir el frontend por HTTPS.
2. Verificar el service worker.
3. Abrir Swagger o el endpoint /api/system/health.
4. Cambiar entre los módulos principales.
5. Cambiar los perfiles RBAC.
6. Consultar territorios, programas y expedientes.
7. Abrir la bandeja de revisión.
8. Descargar o visualizar un documento de prueba.
9. Consultar auditoría.
10. Registrar capturas y observaciones.
```

Endpoint útil:

```text
GET /api/system/health
```

## 11. Evidencias de montaje

Se recomienda conservar:

- Captura del frontend montado.
- Captura de Swagger abierto.
- Resultado de `npm run build`.
- Resultado de `dotnet build`.
- Resultado de `dotnet publish`.
- Resultado de `npm test -- --watch=false`.
- Captura del healthcheck.
- Captura de instalación PWA.
- Acta o minuta de validación con los usuarios.

# Guía técnica de montaje local del prototipo SGDRC-ESAP

## 1. Objetivo

Esta guía describe el montaje local del prototipo SGDRC-ESAP compuesto por:

- Frontend Angular 21 con renderizado SSR y PWA.
- Backend ASP.NET Core .NET 10.
- Base de datos SQLite para desarrollo inmediato.
- Proxy local de las solicitudes `/api/*` desde Angular hacia .NET.

## 2. Requisitos

Verificar la disponibilidad de:

- Node.js compatible con Angular 21.
- npm.
- .NET 10 SDK.
- Git.
- Navegador moderno.
- Sistema operativo Linux, Windows o WSL.

Comandos de verificación:

```bash
node --version
npm --version
dotnet --info
git --version
```

## 3. Instalación de dependencias

Desde la raíz del repositorio:

```bash
npm install

dotnet restore backend/SGDRC.ESAP.slnx
```

## 4. Configuración de variables del frontend

Tomar como referencia el archivo `.env.example` o crear un archivo `.env` en la raíz:

```env
APP_URL="http://localhost:3000"
DOTNET_API_URL="http://localhost:63386"
PORT=4000
```

Nota:

- `.env.Development` puede contener el valor de desarrollo.
- `DOTNET_API_URL` debe apuntar a la URL HTTP publicada por la API .NET.
- El servidor SSR usa el puerto `4000` cuando se ejecuta directamente con Node.
- Angular CLI utiliza el puerto `3000` según `angular.json`.

## 5. Ejecución de la API .NET

Abrir una terminal en la raíz del repositorio y ejecutar:

```bash
dotnet run --project backend/src/SGDRC.Api/SGDRC.Api.csproj --launch-profile SGDRC.Api
```

La configuración predeterminada de desarrollo utiliza SQLite y crea o actualiza los datos iniciales automáticamente.

Direcciones esperadas:

- API HTTP: `http://localhost:63386`
- Swagger: `http://localhost:63386/swagger`
- API HTTPS: `https://localhost:63385`

La base de datos SQLite se crea en el directorio de ejecución con el nombre `sgdrc_esap.db`.

## 6. Ejecución del frontend Angular

En una segunda terminal:

```bash
npm start
```

El servidor de desarrollo queda disponible normalmente en:

- `http://localhost:3000`

## 7. Ejecución con SSR y proxy integrado

Para ejecutar el servidor de producción local:

```bash
npm run build

DOTNET_API_URL="http://localhost:63386" PORT=4000 npm run serve:ssr:app
```

Abrir:

- Aplicación: `http://localhost:4000`
- Swagger: `http://localhost:63386/swagger`

Si `DOTNET_API_URL` no está configurado, el servidor Angular responde `503 DOTNET_API_URL_NOT_CONFIGURED` para las solicitudes `/api/*`.

## 8. Validación del montaje

Ejecutar las siguientes verificaciones:

```bash
npm run build
dotnet build backend/SGDRC.ESAP.slnx
npm test -- --watch=false
```

Comprobaciones manuales:

1. Acceder a Swagger y verificar que la API responde.
2. Acceder al frontend.
3. Iniciar sesión o seleccionar un perfil desde la aplicación.
4. Navegar por los módulos de programas, expedientes y documentos.
5. Consultar la bandeja de revisión.
6. Verificar el mapa territorial.
7. Cambiar el rol desde el menú de perfil.
8. Comprobar que las solicitudes `/api/*` son atendidas por el backend.

## 9. Solución de problemas

### Frontend sin datos o error 503

- Verificar que la API .NET esté en ejecución.
- Confirmar `DOTNET_API_URL`.
- Comprobar que el puerto configurado coincide con el puerto HTTP de la API.

### Certificado HTTPS rechazado

Para desarrollo local, utilizar preferentemente la URL HTTP `http://localhost:63386` y conservar HTTP en `DOTNET_API_URL`.

### Error de conexión CORS

Adicionar en `backend/src/SGDRC.Api/appsettings.json` el origen real del frontend dentro de `Cors:AllowedOrigins`, por ejemplo:

```json
{
  "Cors": {
    "AllowedOrigins": [
      "http://localhost:3000",
      "http://localhost:4000"
    ]
  }
}
```

### Base de datos no se inicializa

Verificar:

```json
{
  "Database": {
    "Provider": "Sqlite",
    "AutoCreateAndSeed": true
  }
}
```

Al iniciar la API deben quedar disponibles los datos iniciales de territoriales, roles, series, subseries, programas y usuarios de demostración.

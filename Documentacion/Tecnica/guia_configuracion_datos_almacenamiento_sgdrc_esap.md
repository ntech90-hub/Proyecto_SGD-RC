# Guía técnica de base de datos y almacenamiento SGDRC-ESAP

## 1. Objetivo

Esta guía describe la configuración de persistencia, almacenamiento documental y auditoría del prototipo SGDRC-ESAP.

## 2. Motores soportados

La API admite:

- PostgreSQL.
- MySQL.
- SQL Server.
- SQLite.
- InMemory.

El motor se selecciona mediante:

```json
{
  "Database": {
    "Provider": "Sqlite",
    "AutoCreateAndSeed": true
  }
}
```

Valores válidos:

```text
PostgreSql
MySql
SqlServer
Sqlite
InMemory
```

## 3. Configuración de conexiones

Las cadenas de conexión se definen en `backend/src/SGDRC.Api/appsettings.json`:

```json
{
  "ConnectionStrings": {
    "PostgreSql": "Host=localhost;Port=5432;Database=sgdrc_esap;Username=postgres;Password=CHANGE_ME",
    "MySql": "Server=localhost;Port=3306;Database=sgdrc_esap;User=root;Password=CHANGE_ME;",
    "SqlServer": "Server=localhost,1433;Database=sgdrc_esap;User Id=sa;Password=CHANGE_ME;TrustServerCertificate=True",
    "Sqlite": "Data Source=sgdrc_esap.db",
    "InMemory": "sgdrc_esap_memory"
  }
}
```

Las credenciales reales no deben almacenarse en texto plano en el repositorio ni compartirse en soportes técnicos. Deben administrarse mediante variables de entorno, secretos o el sistema de identidad institucional.

Ejemplo mediante variables de entorno:

```bash
export Database__Provider="PostgreSql"
export ConnectionStrings__PostgreSql="Host=...;Port=5432;Database=sgdrc_esap;Username=...;Password=..."
export ASPNETCORE_ENVIRONMENT="Production"
```

## 4. Inicialización de datos

Al iniciar la API con `AutoCreateAndSeed=true`, el sistema intenta:

- Inicializar el esquema disponible.
- Crear o migrar la base SQLite.
- Sembrar territoriales, roles, usuarios de demostración y datos maestros.
- Continuar activo si la inicialización falla y registrar una advertencia.

Para SQLite:

```json
{
  "Database": {
    "Provider": "Sqlite",
    "AutoCreateAndSeed": true
  },
  "ConnectionStrings": {
    "Sqlite": "Data Source=sgdrc_esap.db"
  }
}
```

SQLite es adecuado para demostración y desarrollo local. No sustituye PostgreSQL, SQL Server o MySQL en un despliegue institucional con concurrencia y requisitos archivísticos.

## 5. PostgreSQL

Ejemplo de configuración:

```json
{
  "Database": {
    "Provider": "PostgreSql",
    "AutoCreateAndSeed": true
  },
  "ConnectionStrings": {
    "PostgreSql": "Host=postgres-interno;Port=5432;Database=sgdrc_esap;Username=sgdrc;Password=CHANGE_ME"
  }
}
```

Los scripts iniciales se encuentran en:

```text
database/001_initial_schema_postgresql.sql
database/002_seed_data_postgresql.sql
```

Antes de utilizar PostgreSQL en producción:

1. Crear el usuario de aplicación.
2. Conceder únicamente permisos requeridos.
3. Crear los esquemas y tablas mediante los scripts institucionales.
4. Configurar respaldo y continuidad.
5. Verificar índices y esquema.
6. Deshabilitar o controlar el auto-seed según el procedimiento aprobado.

## 6. SQL Server

Ejemplo:

```json
{
  "Database": {
    "Provider": "SqlServer",
    "AutoCreateAndSeed": true
  },
  "ConnectionStrings": {
    "SqlServer": "Server=sql-sgdrc;Database=sgdrc_esap;Integrated Security=True;TrustServerCertificate=True"
  }
}
```

La integración institucional puede requerir:

- Identidad administrada o cuenta de servicio.
- Acceso por red autorizado.
- Auditoría a nivel de base de datos.
- Respaldo y recuperación probada.

## 7. Almacenamiento documental

Configurar la ruta institucional en:

```json
{
  "NetworkStorage": {
    "RootUncPath": "\\\\servidor-esap\\SGDRC_Repositorio$"
  }
}
```

Para pruebas locales puede utilizarse una ruta de disco disponible:

```json
{
  "NetworkStorage": {
    "RootUncPath": "/srv/sgdrc/repositorio"
  }
}
```

En Linux, la ruta puede corresponder a un montaje SMB autenticado o a una carpeta local controlada. En Windows, debe utilizarse una ruta UNC o una unidad montada por la cuenta de servicio.

## 8. Permisos del almacenamiento

La cuenta de servicio necesita:

- Lectura.
- Escritura.
- Creación de carpetas.
- Eliminación solo cuando el proceso lo autorice.
- Acceso al recorrido de rutas y subcarpetas.

No se recomienda otorgar permisos interactivos a usuarios finales.

## 9. Seguridad de archivos

El diseño contempla:

- Escritura atómica mediante archivo temporal y movimiento final.
- Prevención de recorrido de rutas.
- Cálculo de hash SHA-256.
- Control de versiones.
- Bloqueo Check-out / Check-in.
- Registro de eventos de auditoría.

La implementación real debe validarse antes de producción mediante pruebas de:

- Archivos hasta 250 MB.
- Colisión de nombres.
- Interrupción durante la carga.
- Verificación del hash.
- Acceso simultáneo.
- Permisos insuficientes.
- Recuperación ante indisponibilidad del recurso.

## 10. Auditoría

El sistema contempla una bitácora con encadenamiento criptográfico SHA-256. Para producción deben verificarse:

- Registro de usuario y rol.
- Registro de territorial y programa.
- Registro de IP y fecha.
- Prevención de modificación o eliminación de registros históricos.
- Verificación periódica de la cadena.
- Respaldo independiente de la bitácora.

## 11. Variables de entorno recomendadas

```bash
export ASPNETCORE_ENVIRONMENT="Production"
export Database__Provider="PostgreSql"
export ConnectionStrings__PostgreSql="...cadena protegida..."
export NetworkStorage__RootUncPath="\\\\servidor-esap\\SGDRC_Repositorio$"
export Cors__AllowedOrigins__0="https://sgdrc-esap.dominio.gov.co"
```

No incluir contraseñas ni rutas sensibles en documentación pública, capturas o actas.

## 12. Lista de aceptación técnica

Antes de considerar terminado el montaje:

- [ ] Motor de base de datos configurado.
- [ ] Datos iniciales validados.
- [ ] Ruta de almacenamiento accesible por la cuenta de servicio.
- [ ] Permisos mínimos aplicados.
- [ ] Carga de archivo de prueba aprobada.
- [ ] Descarga del archivo aprobada.
- [ ] Hash SHA-256 generado y verificable.
- [ ] Versionamiento aprobado.
- [ ] Auditoría registrada.
- [ ] Cadena de auditoría verificable.
- [ ] Error ante ruta inaccesible registrado.
- [ ] Procedimiento de respaldo probado.
- [ ] Evidencias adjuntas a acta o informe técnico.

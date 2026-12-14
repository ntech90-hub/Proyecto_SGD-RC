# Guía de uso para usuarios finales - SGDRC-ESAP

## 1. Propósito

Esta guía explica cómo utilizar el Sistema de Gestión Documental de Registros Calificados de la ESAP (SGDRC-ESAP) para:

- Consultar programas académicos.
- Administrar expedientes.
- Cargar y actualizar documentos.
- Participar en revisiones y aprobaciones.
- Consultar observaciones y auditoría.
- Realizar el cierre electrónico FUID.
- Utilizar la guía integrada del sistema.

## 2. Acceso al sistema

### 2.1 Requisitos

Utilice:

- Credenciales institucionales asignadas.
- Navegador actualizado.
- Conexión a la red institucional.
- Permisos asociados a su rol.

### 2.2 Inicio de sesión

1. Abra la dirección del SGDRC-ESAP proporcionada por la ESAP.
2. Digite el usuario en el campo **Usuario**.
3. Digite la contraseña en el campo **Contraseña**.
4. Seleccione **Mantener sesión** si desea conservar la sesión iniciada.
5. Pulse **Ingresar al sistema**.

Si la contraseña o el usuario no son válidos, revise las credenciales o solicite restablecimiento de contraseña a Mesa de Servicio TI.

## 3. Navegación principal

Después de ingresar encontrará:

- Menú lateral con los módulos disponibles.
- Ruta de ubicación actual en la parte superior.
- Búsqueda rápida.
- Notificaciones.
- Información del usuario y rol activo.
- Botón para instalar la aplicación PWA.
- Botón para cerrar sesión.

En dispositivos móviles puede abrir el menú lateral con el botón de hamburguesa.

## 4. Roles y permisos

Las acciones disponibles dependen del rol asignado.

### Administrador Documental

Puede:

- Crear programas y expedientes.
- Administrar documentos.
- Aprobar documentos a la versión oficial `v1.0`.
- Administrar la TRD.
- Ejecutar el cierre FUID.

### Coordinador Territorial

Puede:

- Revisar expedientes de su territorial.
- Agregar observaciones.
- Emitir aval territorial.
- Devolver documentos para subsanación.

### Líder de Entornos Virtuales

Puede:

- Revisar medios educativos y recursos LMS.
- Emitir aval técnico para modalidades virtuales y a distancia.
- Devolver documentos con observaciones técnicas.

### Docente o Contratista CPS

Puede:

- Cargar borradores `v0.x` sobre los programas asignados.
- Ejecutar Check-out y Check-in.
- Responder observaciones.

No puede aprobar documentos `v1.0` ni cerrar expedientes.

### Administrador TI

Puede:

- Consultar auditoría e integridad.
- Verificar registros técnicos.
- Apoyar la administración del sistema.

No puede emitir avales académicos ni cerrar expedientes.

## 5. Consulta del tablero ejecutivo

El tablero presenta información sobre:

- Registro Calificado.
- Acreditación.
- Autoevaluación.
- Programas próximos a vencer.
- Expedientes activos.
- Avance por factores de calidad.
- Actividad reciente.

### Cambiar la vista

1. Abra **Tablero ejecutivo**.
2. Seleccione **Registro Calificado**, **Acreditación** o **Autoevaluación**.
3. Utilice el filtro territorial si desea consultar una sede específica.
4. Abra las tarjetas o calendarios para ver el detalle disponible.

El semáforo permite identificar alertas de vencimiento y priorizar acciones.

## 6. Consulta del mapa territorial

1. Abra **Mapa territorial**.
2. Seleccione un departamento en el mapa o una territorial en la paleta inferior.
3. Consulte los programas y procesos asociados.
4. Pulse el enlace disponible para consultar expedientes de la territorial.

## 7. Consulta de programas académicos

1. Abra **Programas académicos**.
2. Utilice los filtros de nivel o modalidad.
3. Consulte el nombre del programa, código SNIES, modalidad y vigencia.
4. Abra la ficha del programa para revisar su información.
5. Utilice **Abrir expediente** para consultar los expedientes asociados.

Para exportar el listado:

1. Configure los filtros deseados.
2. Pulse **Exportar** o **Exportar CSV**, según la opción disponible.
3. Guarde el archivo generado.

## 8. Gestión de expedientes

### 8.1 Consultar expedientes

1. Abra **Expedientes**.
2. Utilice la búsqueda por código, SNIES o nombre.
3. Filtre por tipo de trámite si es necesario.
4. Abra un expediente para consultar su resumen.

La ficha puede presentar:

- Código del expediente.
- SNIES y programa.
- Territorial.
- Tipo de trámite.
- Estado.
- Avance por etapas.
- Documentos asociados.
- Actividad reciente.

### 8.2 Crear un expediente

Solo los usuarios autorizados pueden crear expedientes.

1. Abra **Expedientes**.
2. Pulse **Nuevo expediente**.
3. Seleccione el SNIES.
4. Seleccione el tipo de trámite:
   - Nuevo.
   - Renovación.
   - Modificación.
5. Confirme la territorial.
6. Pulse **Crear expediente**.

Verifique el código generado antes de continuar con la carga documental.

## 9. Carga y actualización de documentos

### 9.1 Antes de cargar

Verifique:

- Que el expediente sea el correcto.
- Que el documento corresponda a la subserie y tipo documental.
- Que el formato esté permitido.
- Que el contenido esté completo y revisado.

La nomenclatura oficial se genera a partir de la estructura TRD. No modifique el nombre recomendado.

### 9.2 Cargar un documento nuevo

1. Abra **Documentos**.
2. Seleccione el expediente activo.
3. Pulse **Cargar documento**.
4. Seleccione el archivo.
5. Digite el título del documento.
6. Seleccione la subserie documental.
7. Seleccione el tipo documental.
8. Seleccione la condición o aspecto asociado.
9. Revise el nombre oficial generado.
10. Pulse **Cargar**.

El documento nuevo se crea como borrador `v0.x`.

## 10. Consultar un documento

1. Abra **Documentos**.
2. Busque el documento por nombre, propietario o archivo.
3. Filtre por estado o subserie si es necesario.
4. Pulse el nombre del documento.

El visor puede mostrar:

- Nombre oficial TRD.
- Estado.
- Versión.
- Propietario.
- Fecha.
- Huella SHA-256.
- Historial de versiones.
- Comentarios.

## 11. Check-out y Check-in

### 11.1 Bloquear un documento para edición

1. Abra **Documentos**.
2. Localice el documento en estado **Borrador** o **Devuelto**.
3. Pulse el botón o icono de candado.
4. Seleccione **Check-out**.

El sistema registra que el documento está bloqueado por el usuario.

### 11.2 Actualizar una versión

1. Realice los ajustes externos sobre el archivo.
2. Regrese al SGDRC-ESAP.
3. Abra el documento bloqueado.
4. Cree una nueva versión e indique el resumen de cambios.
5. Pulse **Check-in**.

El sistema conserva las versiones anteriores y genera una nueva versión menor, por ejemplo `v0.2` o `v0.3`.

Mientras exista el bloqueo, otros usuarios no podrán cargar una nueva versión.

## 12. Envío a revisión

1. Abra **Documentos**.
2. Confirme que no existe Check-out activo.
3. Seleccione el documento.
4. Pulse **Enviar a revisión**.

La revisión puede incluir:

- Coordinador Territorial.
- Líder de Entornos Virtuales.
- Administrador Documental.

El documento cambia a estado **En revisión** y queda visible en la Bandeja de revisión.

## 13. Bandeja de revisión

### 13.1 Consultar documentos pendientes

1. Abra **Bandeja de revisión**.
2. Seleccione un documento pendiente.
3. Revise el nombre TRD, programa y versión.
4. Consulte el historial y observaciones anteriores.

### 13.2 Agregar un comentario

1. Seleccione el documento.
2. Digite el comentario en el campo disponible.
3. Pulse **Guardar comentario**.

Los comentarios no reemplazan la decisión de aprobar o devolver.

### 13.3 Devolver un documento

1. Abra el documento en revisión.
2. Digite una observación técnica clara.
3. Confirme que el texto tenga al menos 15 caracteres.
4. Pulse **Devolver**.

El documento vuelve a estado **Devuelto** y queda disponible para subsanación.

### 13.4 Aprobar un documento

Solo los usuarios autorizados pueden aprobar.

1. Abra el documento en revisión.
2. Verifique la versión, el expediente y las observaciones.
3. Digite una nota de aprobación si corresponde.
4. Pulse **Aprobar**.

Según el estado y los avales necesarios, el documento puede avanzar hasta la aprobación y promoción a `v1.0`.

## 14. Contratistas CPS

1. Abra **Contratistas**.
2. Consulte la vigencia de los contratos.
3. Verifique el número CPS, contratista, programa y territorial.
4. Identifique si el contrato está vigente o vencido.

Los contratistas vencidos no pueden cargar documentos ni ejecutar Check-out.

## 15. TRD y permisos

### 15.1 Consulta de la TRD

1. Abra **TRD y permisos**.
2. Consulte el árbol de Series y Subseries.
3. Revise el código, nombre, tiempo de retención y disposición final.
4. Consulte los tipos documentales asociados.

### 15.2 Consulta de roles

1. Abra la pestaña **Roles y permisos**.
2. Revise las acciones disponibles para cada perfil.
3. Verifique el alcance territorial o nacional.

Los cambios de parametrización deben ser realizados por el Administrador Documental o el Administrador TI autorizado.

## 16. Auditoría y cierre

### 16.1 Consultar auditoría

1. Abra **Auditoría y cierre**.
2. Utilice los filtros por acción, usuario o fecha.
3. Consulte el detalle de una entrada.
4. Verifique el resultado de la cadena SHA-256.

### 16.2 Exportar la auditoría

1. Configure los filtros deseados.
2. Pulse **Exportar CSV**.
3. Guarde el archivo generado.

### 16.3 Cierre FUID

Solo el usuario autorizado puede ejecutar el cierre.

1. Abra **Expedientes**.
2. Seleccione el expediente.
3. Verifique que todos los documentos obligatorios estén en estado `Aprobado` o `v1.0`.
4. Pulse **Cerrar expediente FUID**.

El cierre no se ejecuta si existen documentos en:

- Borrador.
- En revisión.
- Devuelto.

Cuando el cierre sea permitido, el sistema genera el soporte electrónico correspondiente y registra el cierre en la auditoría.

## 17. Migración de archivos históricos

1. Abra **Migración**.
2. Consulte los archivos pendientes.
3. Seleccione el expediente.
4. Seleccione la subserie y el tipo documental TRD.
5. Confirme la clasificación.

El sistema registra el movimiento o clasificación y el evento de auditoría correspondiente.

## 18. Guía integrada del sistema

El módulo **Guía de uso y documentación técnica** permite consultar:

- Marco normativo.
- Roles.
- Los diez módulos.
- Procedimiento SACES.
- Errores frecuentes.
- Información técnica.

Puede descargar el resumen SQL disponible en la guía si tiene la función asignada.

## 19. Instalación de la aplicación PWA

En navegadores compatibles:

1. Pulse **Instalar aplicación**.
2. Confirme la instalación en el navegador.
3. Abra el SGDRC desde el acceso creado.

La PWA puede utilizar almacenamiento local y caché de consulta. Los cambios documentales siguen requiriendo conexión con el sistema.

## 20. Errores frecuentes

### No puedo iniciar sesión

- Verifique usuario y contraseña.
- Confirme que su cuenta esté activa.
- Solicite soporte a Mesa de Servicio TI.

### No aparece un programa o expediente

- Revise los filtros activos.
- Confirme que tiene permisos sobre la territorial o programa.
- Cambie el perfil si está realizando una prueba RBAC.

### No puedo cargar un documento

- Verifique el contrato CPS.
- Confirme el formato permitido.
- Revise que el expediente esté disponible.
- Confirme que no existe otro bloqueo.

### No puedo enviar a revisión

- Ejecute Check-in para cerrar el bloqueo.
- Confirme que el documento sea editable.
- Verifique su rol.

### No puedo devolver un documento

- Escriba una observación de al menos 15 caracteres.
- Confirme que tiene permisos de devolución.

### No puedo cerrar FUID

- Revise los folios pendientes.
- Promueva a `v1.0` todos los documentos obligatorios.
- Confirme que el expediente no contiene documentos devueltos o en revisión.

### El mapa territorial no muestra información

- Actualice la página.
- Verifique la conexión.
- Espere a que la aplicación finalice la carga.

## 21. Recomendaciones de uso

- No comparta su usuario o contraseña.
- Cierre sesión al finalizar el trabajo.
- Revise el nombre oficial TRD antes de cargar.
- No deje documentos bloqueados durante periodos prolongados.
- Registre observaciones claras y verificables.
- No modifique documentos aprobados en `v1.0`.
- Conserve capturas o soportes cuando reportes una incidencia.

## 22. Reporte de incidencias

Al reportar una incidencia a soporte técnico incluya:

- Fecha y hora.
- Usuario y rol utilizado.
- Código SNIES o expediente.
- Código o nombre del documento.
- Acción realizada.
- Mensaje de error.
- Captura de pantalla.
- Navegador utilizado.
- Pasos para reproducir el problema.

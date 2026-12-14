# Trabajo práctico 14 - Reservas de salas: autenticación y sesiones con MongoDB

Esta es una actualización de la aplicación de reservas de salas de estudio que vengo desarrollando desde los TP 06 hasta el TP 13.

En los trabajos anteriores incorporé las operaciones del CRUD, la conexión con MongoDB Atlas, las consultas con filtros, búsqueda, ordenamiento y paginación, y la aplicación web completa para administrar las reservas.

En esta entrega incorporé un sistema de registro e inicio de sesión de usuarios. También agregué el almacenamiento seguro de contraseñas mediante bcrypt y la administración de sesiones persistentes utilizando express-session y connect-mongo.

Además, protegí las operaciones que modifican las reservas para que solamente puedan ejecutarse cuando existe una sesión autenticada. Las consultas de lectura continúan disponibles públicamente.

Las reservas, los usuarios y las sesiones se almacenan en MongoDB Atlas. Por eso, la información persiste cuando se reinicia el servidor.

Hecho con Node.js, Express 5, EJS, Mongoose y MongoDB.

**Alumno:** Renato G. Trentini.

---

## 1. Inicio del proyecto

- Arranqué desde el proyecto del TP 13, que ya tenía el CRUD completo, la conexión con MongoDB Atlas, la aplicación web y las consultas con búsqueda, filtros, ordenamiento y paginación.
- Mantuve la estructura general de carpetas y la separación entre rutas, controladores, servicios, modelos y middlewares.
- Conservé las operaciones anteriores para crear, consultar, modificar y eliminar reservas desde la API y el sitio HTML.
- Mantuve la búsqueda por fragmento del nombre del estudiante, el filtro por sala, el ordenamiento y la paginación.
- Incorporé un modelo de usuarios para almacenar las cuentas registradas.
- Incorporé un servicio de usuarios para registrar y autenticar cuentas.
- Incorporé el almacenamiento de contraseñas mediante hashes generados con bcrypt.
- Incorporé el registro, el inicio y el cierre de sesión.
- Incorporé sesiones persistentes almacenadas en MongoDB mediante connect-mongo.
- Incorporé un middleware para proteger las operaciones que requieren autenticación.
- Protegí las operaciones de escritura tanto en la aplicación web como en la API.
- Mantuve públicas las consultas de lectura de reservas.
- Incorporé la variable de entorno `SESSION_SECRET` para proteger las sesiones.

No se incluyen en la entrega el historial de Git, la carpeta `node_modules` ni el archivo `.env`.

## 2. Versiones

Las dependencias utilizadas en el proyecto son las siguientes:

| Herramienta | Versión declarada |
|---|---|
| Node.js | v22.16.0 |
| Express | ^5.2.1 |
| Mongoose | ^9.13.4 |
| MongoDB | ^7.9.1 |
| EJS | ^6.0.1 |
| express-ejs-layouts | ^2.5.1 |
| express-session | ^1.18.2 |
| connect-mongo | ^6.0.0 |
| bcryptjs | ^3.0.3 |
| dotenv | ^18.0.9 |
| morgan | ^1.12.1 |
| ESLint | ^10.12.0 |
| @eslint/js | ^10.0.1 |
| Prettier | ^3.9.10 |

Las dependencias están declaradas en `package.json`. Las versiones exactas instaladas quedan registradas en `package-lock.json`.

El proyecto utiliza **CommonJS**, mediante `require` y `module.exports`.

Los nombres, correos electrónicos, contraseñas y reservas que aparecen en los ejemplos de este README son datos ficticios de prueba. No representan información personal de usuarios reales.

## 3. Preparar MongoDB Atlas

1. Utilizo un clúster gratuito M0 en MongoDB Atlas.
2. Tengo configurado un usuario de base de datos para conectarme.
3. En Network Access está autorizada la IP desde la que me conecto.
4. La base de datos utilizada en este trabajo se llama `reservas_salas_u14`.
5. Las colecciones utilizadas son:
   - `reservas`
   - `usuarios`
   - `sesiones`

Las colecciones se crean automáticamente cuando se guardan los primeros documentos.

Cada colección tiene una responsabilidad diferente:

- `reservas`: almacena las reservas de salas de estudio.
- `usuarios`: almacena las cuentas registradas y sus hashes de contraseñas.
- `sesiones`: almacena las sesiones de los usuarios autenticados.

El sitio HTML y la API trabajan sobre la misma base de datos. Por eso, una reserva creada o modificada desde una de las interfaces también puede consultarse desde la otra.

## 4. Variables de entorno y DNS

El archivo `.env` contiene los datos reales de conexión y los secretos de la aplicación. No debe subirse al repositorio.

El proyecto incluye una plantilla `.env.example` con la siguiente estructura:

```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<USUARIO>:<CLAVE>@<CLUSTER>/reservas_salas_u14?retryWrites=true&w=majority
SESSION_SECRET=
```

Las variables utilizadas son:

- `PORT`: indica el puerto en el que se inicia la aplicación.
- `NODE_ENV`: establece el entorno de ejecución.
- `MONGODB_URI`: contiene la dirección de conexión con MongoDB Atlas.
- `SESSION_SECRET`: contiene el secreto utilizado para firmar las cookies de sesión.

Los valores `<USUARIO>`, `<CLAVE>` y `<CLUSTER>` son marcadores que deben reemplazarse por los datos reales de cada conexión.

Para preparar el entorno se copia `.env.example` y se completa con los valores correspondientes.

`SESSION_SECRET` debe contener una cadena aleatoria, privada y estable. No conviene cambiarla en cada inicio, porque se utiliza para verificar las cookies de sesión.

La corrección de DNS está en `src/config/base-datos.js`, donde se utilizan los servidores `8.8.8.8` y `1.1.1.1`, como en los trabajos anteriores.

Esta configuración permite resolver la dirección `mongodb+srv` de Atlas.

El archivo `.env` debe mantenerse privado y no debe compartirse ni publicarse.

## 5. Cómo iniciar la aplicación

Primero hay que instalar las dependencias utilizando el archivo `package-lock.json`:

```bash
npm ci
```

`npm ci` realiza una instalación limpia y respeta las versiones exactas registradas en `package-lock.json`. Si se modifica `package.json`, hay que actualizar también el archivo de bloqueo antes de entregar el proyecto.

Para iniciar el servidor en el entorno local utilizo:

```bash
npm run start:local
```

Este comando ejecuta:

```bash
node --env-file=.env src/index.js
```

Es importante utilizar `start:local` porque carga las variables del archivo `.env` antes de iniciar la aplicación.

En cambio, `npm start` ejecuta:

```bash
node src/index.js
```

Este último comando no carga automáticamente el archivo `.env`. Por eso, para el desarrollo local utilizo `npm run start:local`.

Después se abre:

```text
http://localhost:3000
```

El arranque se realiza en este orden:

1. Lee la configuración del entorno.
2. Verifica las variables necesarias.
3. Establece la conexión con MongoDB Atlas.
4. Inicializa el modelo de usuarios.
5. Configura los servicios, controladores y rutas.
6. Inicia el servidor y abre el puerto.

Si falta una variable necesaria o falla la conexión, muestra el error y no inicia el servidor.

### Comandos disponibles

Los siguientes comandos están definidos en `package.json`. Además, `npm ci` instala las dependencias desde el archivo de bloqueo:

| Comando | Qué hace |
|---|---|
| `npm start` | Inicia la aplicación sin cargar automáticamente el `.env` |
| `npm run start:local` | Inicia la aplicación cargando el `.env` |
| `npm run comprobardb` | Comprueba la conexión con MongoDB |
| `npm run validar` | Ejecuta el script de validación de una reserva |
| `npm run crear` | Ejecuta el script para crear una reserva |
| `npm run listar` | Ejecuta el script para listar reservas |
| `npm run format` | Aplica Prettier sobre `src` y `scripts` |
| `npm run format:check` | Comprueba el formato |
| `npm run lint` | Ejecuta ESLint |
| `npm run check` | Ejecuta la comprobación de formato y ESLint |

En la revisión final se ejecutaron `npm ci`, `npm run format` y `npm run check`. La instalación terminó correctamente y la auditoría informó `0 vulnerabilities`; Prettier y ESLint finalizaron sin errores.

## 6. Cómo está organizado el proyecto

```text
src/
  config/
    entorno.js
    base-datos.js

  modelos/
    reservas.js
    usuarios.js

  servicios/
    serviceReserva.js
    serviceUsuario.js
    criterios-reservas.js

  controladores/
    controlReserva.js
    controlAuth.js

  rutas/
    rutasReserva.js
    rutasApi.js
    auth-web.js
    auth-api.js

  middlewares/
    sesiones.js
    exigirSesion.js
    reservas.js

  views/
    auth/
    reservas/
    layouts/

  app.js
  index.js

scripts/
  comprobar-conexion.js
  validar-reserva.js
  crear-reserva.js
  listar-reserva.js

public/
  css/
  img/
```

La estructura representa las responsabilidades principales de la aplicación. Puede haber otros archivos auxiliares dentro de las carpetas.

La idea es mantener separadas las responsabilidades:

- Los modelos definen la estructura de los documentos y sus validaciones.
- Los servicios se comunican con MongoDB y realizan las operaciones de negocio.
- Los controladores reciben las solicitudes y preparan las respuestas.
- Las rutas conectan las direcciones con sus controladores.
- Los middlewares validan los datos y controlan el acceso a las operaciones protegidas.
- Las vistas EJS generan las páginas HTML.
- `app.js` configura Express, los middlewares, las sesiones y las rutas.
- `index.js` prepara la conexión y el arranque del servidor.

Tanto las rutas HTML como las rutas de la API utilizan los mismos servicios. De esta manera, no se duplica la lógica de acceso a MongoDB.

## 7. Modelo de reserva

Los campos de una reserva son:

| Campo | Regla |
|---|---|
| estudiante | Texto obligatorio, con espacios exteriores eliminados |
| email | Texto obligatorio, debe contener `@` |
| sala | `Sala Norte`, `Sala Sur` o `Sala Multimedia` |
| fecha | Texto obligatorio |
| turno | `Mañana`, `Tarde` o `Noche` |
| personas | Número entero entre 1 y 6 |
| estado | `pendiente` o `confirmada` |

El estado tiene un valor predeterminado: `pendiente`.

### Diferencia entre crear y modificar

Para crear una reserva mediante POST, el cliente solamente puede enviar los seis campos originales:

- estudiante
- email
- sala
- fecha
- turno
- personas

No puede enviar `estado` ni `_id`. Si intenta agregar alguno de esos campos, la solicitud se rechaza con código 400.

El estado se asigna automáticamente como `pendiente` desde el modelo.

Para reemplazar una reserva mediante PUT se deben enviar los siete campos, incluido `estado`.

Para PATCH solamente se permiten los campos `personas` y `estado`. Se puede enviar uno o los dos, pero no se aceptan otros campos.

El servicio no pasa directamente `req.body` a Mongoose. Utiliza los campos que fueron validados y preparados por los middlewares o por el controlador.

También se rechazan datos ausentes, campos no permitidos y valores incorrectos para `personas`.

Además de las validaciones del middleware, el modelo de Mongoose tiene sus propias validaciones.

## 8. Usuarios y autenticación

En esta entrega incorporé un sistema de autenticación para identificar a los usuarios que utilizan la aplicación.

El modelo de usuarios se encuentra en `src/modelos/usuarios.js`, mientras que las operaciones de registro y autenticación se encuentran en `src/servicios/serviceUsuario.js`.

### Registro de usuarios

El registro permite crear una cuenta con correo electrónico y contraseña.

El correo electrónico se normaliza antes de guardarse, eliminando espacios exteriores y convirtiéndolo a minúsculas.

Se realizan validaciones para controlar que:

- El correo electrónico tenga un formato permitido.
- La contraseña cumpla con la longitud mínima establecida.
- La contraseña no supere el límite de bytes admitido.
- No exista otra cuenta registrada con el mismo correo electrónico.

El correo electrónico tiene una restricción de unicidad en MongoDB.

Cuando se registra un usuario, la aplicación no inicia automáticamente su sesión. Una vez registrado, debe ingresar desde el formulario de inicio de sesión.

### Almacenamiento de contraseñas con bcrypt

Las contraseñas nunca se almacenan como texto plano.

Para protegerlas se utiliza `bcryptjs`.

Durante el registro, la contraseña se procesa mediante `bcrypt.hash()` y se almacena el resultado en el campo `claveHash`.

Se utiliza un factor de costo de 12.

Cuando el usuario inicia sesión, el servicio recupera el hash almacenado y utiliza `bcrypt.compare()` para comparar la contraseña ingresada con el hash.

No se descifra la contraseña almacenada. bcrypt permite comprobar si la contraseña ingresada corresponde al hash guardado.

El campo `claveHash` no se devuelve en las respuestas de la API ni se muestra en las vistas.

### Inicio de sesión

Cuando se envían credenciales correctas:

1. El servicio busca el usuario por su correo electrónico.
2. Recupera el hash de la contraseña.
3. Compara la contraseña ingresada mediante bcrypt.
4. Si las credenciales son correctas, se regenera la sesión.
5. Se guarda la información pública del usuario en `req.session.usuario`.
6. Se guarda la sesión antes de responder.

La aplicación utiliza la sesión para reconocer al usuario durante las solicitudes posteriores.

Si los datos enviados no cumplen las reglas de validación, se responde con `400 Bad Request`. Si el formato de los datos es válido, pero el correo y la contraseña no corresponden a una cuenta, se responde con `401 Unauthorized`. Esta distinción se aplica tanto a la API como al formulario web.

### Información del usuario en la sesión

La sesión contiene los datos necesarios para identificar al usuario autenticado, sin almacenar la contraseña ni el hash.

La información de usuario utilizada por la aplicación incluye:

- ID del usuario.
- Correo electrónico.

El servidor utiliza `req.session.usuario` para comprobar si existe una sesión autenticada.

## 9. Sesiones persistentes con MongoDB

Para administrar las sesiones utilizo:

- `express-session`: administra las sesiones de Express.
- `connect-mongo`: almacena las sesiones en MongoDB.
- `mongoose`: proporciona la conexión existente con la base de datos.

La configuración se encuentra en `src/middlewares/sesiones.js`.

### Almacenamiento de sesiones

Las sesiones se guardan en la colección `sesiones` de la base de datos `reservas_salas_u14`.

Se reutiliza el cliente de MongoDB que ya utiliza Mongoose. De esta manera, no se crea una conexión independiente solamente para las sesiones.

La configuración establece:

- Nombre de cookie: `reservas.sid`.
- Tiempo de vida de la sesión: una hora.
- Tiempo máximo de la cookie: una hora.
- Cookie `HttpOnly`.
- `SameSite=Lax`.
- `Secure` cuando la aplicación se ejecuta en producción.
- Almacenamiento persistente mediante MongoDB.

### ¿Qué contiene la cookie?

El navegador recibe una cookie denominada `reservas.sid`.

Esta cookie permite identificar la sesión correspondiente en el servidor.

La cookie no contiene la contraseña del usuario ni representa por sí sola toda la información de la sesión.

El servidor utiliza su identificador para recuperar la sesión almacenada en MongoDB.

### Diferencia entre usuario y sesión

Es importante distinguir ambos conceptos:

| Usuario | Sesión |
|---|---|
| Representa una cuenta registrada. | Representa una autenticación activa. |
| Se almacena en `usuarios`. | Se almacena en `sesiones`. |
| Conserva su identidad aunque cierre sesión. | Tiene un tiempo de vida limitado. |
| Contiene el correo electrónico y el hash de la contraseña. | Permite reconocer al usuario autenticado. |

Un usuario puede existir en la colección `usuarios` sin tener una sesión activa.

Cuando inicia sesión, se crea una sesión asociada a su autenticación.

### Persistencia después de reiniciar Node.js

Como las sesiones se almacenan en MongoDB y no solamente en la memoria del proceso, pueden mantenerse después de reiniciar el servidor, siempre que no hayan vencido y se conserve el mismo secreto de sesión.

Esta característica se comprobó durante las pruebas: inicié sesión, reinicié Node.js sin cerrar la sesión y consulté nuevamente el endpoint de sesión. La aplicación reconoció al mismo usuario.

## 10. Cierre de sesión

El cierre de sesión destruye la sesión almacenada en el servidor y elimina la cookie del navegador.

Desde la aplicación web, el usuario utiliza la opción de cerrar sesión del menú.

Desde la API se utiliza:

```text
POST /api/auth/salir
```

Cuando se ejecuta correctamente, la API responde:

```http
204 No Content
```

Después del cierre de sesión, una consulta a `GET /api/auth/sesion` devuelve:

```http
401 Unauthorized
```

Esto permite comprobar que la sesión ya no se encuentra activa.

Cerrar sesión no elimina la cuenta del usuario de la colección `usuarios`. Solamente invalida su sesión.

## 11. Protección de rutas y operaciones

Para controlar el acceso incorporé el middleware `exigirSesion.js`.

Este middleware verifica si existe un usuario autenticado en:

```js
req.session?.usuario
```

Si existe, permite continuar con la solicitud mediante `next()`.

Si no existe una sesión:

- Para las rutas de la API responde con código 401 y un objeto JSON.
- Para las rutas web responde con una redirección 303 hacia `/auth/login`.

### Rutas públicas

Se mantienen públicas las operaciones de lectura:

- Página de inicio.
- Listado de reservas.
- Detalle de una reserva.
- Consultas y búsquedas de reservas desde la API.
- Consulta del estado de la sesión.

También son públicos los formularios y operaciones necesarios para registrar e iniciar sesión.

### Rutas protegidas

Las operaciones que modifican las reservas requieren una sesión activa.

En la aplicación web se protegen:

- Mostrar el formulario de creación.
- Crear una reserva.
- Mostrar el formulario de edición.
- Guardar una edición.
- Mostrar el formulario de cambio de estado.
- Modificar el estado.
- Mostrar la confirmación de eliminación.
- Eliminar una reserva.

En la API se protegen:

- `POST /api/reservas`
- `PUT /api/reservas/:id`
- `PATCH /api/reservas/:id`
- `DELETE /api/reservas/:id`

La protección se ejecuta antes de las validaciones y los controladores correspondientes.

Por eso, una solicitud sin sesión no puede realizar una modificación aunque envíe datos válidos.

### Respuestas cuando no existe una sesión

Para la API:

```json
{
  "error": "Debés iniciar sesión para realizar esta operación."
}
```

Código HTTP:

```http
401 Unauthorized
```

Para las rutas web:

```http
303 See Other
Location: /auth/login
```

## 12. Endpoints

### Autenticación desde la API

| Método y dirección | Resultado |
|---|---|
| `POST /api/auth/registro` | Registra un usuario |
| `POST /api/auth/login` | Inicia una sesión |
| `GET /api/auth/sesion` | Consulta la sesión activa |
| `POST /api/auth/salir` | Destruye la sesión |

Respuestas principales:

| Situación | Código HTTP |
|---|---|
| Usuario registrado correctamente | 201 |
| Inicio de sesión correcto | 200 |
| Sesión activa | 200 |
| No existe una sesión activa | 401 |
| Datos de inicio de sesión inválidos (por ejemplo, email con formato incorrecto o contraseña que no cumple las reglas) | 400 |
| Credenciales incorrectas (datos válidos, pero combinación de email y contraseña incorrecta) | 401 |
| Datos de registro inválidos | 400 |
| Correo electrónico duplicado | 409 |
| Cierre de sesión correcto | 204 |

### Reservas desde la API

| Método y dirección | Resultado |
|---|---|
| `GET /api/reservas` | Lista las reservas |
| `GET /api/reservas/consulta` | Busca y filtra reservas con los criterios del TP 13 |
| `GET /api/reservas/:id` | Busca una reserva por su ID |
| `POST /api/reservas` | Crea una reserva, requiere sesión |
| `PUT /api/reservas/:id` | Reemplaza una reserva, requiere sesión |
| `PATCH /api/reservas/:id` | Modifica `personas`, `estado` o ambos, requiere sesión |
| `DELETE /api/reservas/:id` | Elimina una reserva, requiere sesión |

Las consultas GET continúan siendo públicas. Las operaciones POST, PUT, PATCH y DELETE requieren autenticación.

La ruta específica `/consulta` se registra antes de la ruta dinámica `/:id`, para evitar que Express interprete la palabra `consulta` como un identificador.

### Consultas y búsqueda

El endpoint:

```text
GET /api/reservas/consulta
```

mantiene los criterios incorporados en el TP 13:

| Parámetro | Función |
|---|---|
| `q` | Busca un fragmento del nombre del estudiante |
| `sala` | Filtra por el nombre exacto de la sala |
| `orden` | Indica cómo se ordenan los resultados |
| `pagina` | Indica qué página se quiere consultar |
| `limite` | Indica cuántas reservas se muestran por página |

Los valores permitidos para `orden` son:

- `estudiante`
- `personas-asc`
- `personas-desc`

Los valores predeterminados son:

- Página: `1`.
- Límite: `2`.
- Orden: `estudiante`.

Se mantienen las validaciones de parámetros repetidos, parámetros desconocidos, tipos de datos y límites permitidos.

La búsqueda por nombre interpreta los caracteres especiales como texto literal para evitar que se ejecuten como operadores de una expresión regular.

### Sitio HTML

| Dirección | Qué hace |
|---|---|
| `GET /` | Página de inicio |
| `GET /auth/registro` | Muestra el formulario de registro |
| `POST /auth/registro` | Procesa el registro web |
| `GET /auth/login` | Muestra el formulario de inicio de sesión |
| `POST /auth/login` | Procesa el inicio de sesión web |
| `POST /auth/salir` | Cierra la sesión web |
| `GET /reservas` | Muestra el listado de reservas y las consultas |
| `GET /reservas/nueva` | Muestra el formulario de creación, requiere sesión |
| `POST /reservas` | Guarda una reserva, requiere sesión |
| `GET /reservas/:id` | Muestra el detalle de una reserva |
| `GET /reservas/:id/editar` | Muestra el formulario de edición, requiere sesión |
| `POST /reservas/:id/editar` | Guarda la edición, requiere sesión |
| `GET /reservas/:id/estado` | Muestra el formulario de cambio de estado, requiere sesión |
| `POST /reservas/:id/estado` | Actualiza el estado, requiere sesión |
| `GET /reservas/:id/eliminar` | Muestra la confirmación de eliminación, requiere sesión |
| `POST /reservas/:id/eliminar` | Elimina la reserva, requiere sesión |

Las rutas web de escritura utilizan formularios HTML y redirecciones para mostrar los resultados.

## 13. Cómo probar en Postman

Para realizar las pruebas hay que tener el servidor iniciado con:

```bash
npm run start:local
```

La dirección base es:

```text
http://localhost:3000
```

### Registro de usuario

**Método:** POST

**URL:**

```text
http://localhost:3000/api/auth/registro
```

**Body:** raw → JSON

```json
{
  "email": "usuario@example.com",
  "clave": "UnaClaveSegura123"
}
```

La respuesta esperada es `201 Created`.

El usuario se guarda con la contraseña procesada mediante bcrypt.

Si se intenta registrar nuevamente el mismo correo electrónico, la API responde `409 Conflict`.

### Inicio de sesión

**Método:** POST

**URL:**

```text
http://localhost:3000/api/auth/login
```

**Body:** raw → JSON

```json
{
  "email": "usuario@example.com",
  "clave": "UnaClaveSegura123"
}
```

La respuesta esperada es `200 OK`.

Postman debe conservar la cookie `reservas.sid` para las siguientes solicitudes autenticadas.

Para distinguir los errores de inicio de sesión, también se probaron estos casos:

- Email con formato inválido: `400 Bad Request`.
- Email válido y contraseña incorrecta: `401 Unauthorized`.

Un `400` indica que los datos enviados no superan la validación. Un `401` indica que los datos tienen un formato válido, pero las credenciales no son correctas.

### Consultar la sesión

**Método:** GET

**URL:**

```text
http://localhost:3000/api/auth/sesion
```

Con una sesión activa, la respuesta es `200 OK` y devuelve los datos públicos del usuario.

Sin una sesión activa, responde `401 Unauthorized`.

### Cerrar sesión

**Método:** POST

**URL:**

```text
http://localhost:3000/api/auth/salir
```

La respuesta esperada es `204 No Content`.

Después se puede consultar nuevamente la sesión para comprobar que devuelve `401 Unauthorized`.

### Crear una reserva autenticado

**Método:** POST

**URL:**

```text
http://localhost:3000/api/reservas
```

**Body:** raw → JSON

```json
{
  "estudiante": "Prueba TP14 API",
  "email": "prueba.api@example.com",
  "sala": "Sala Norte",
  "fecha": "2026-12-16",
  "turno": "Tarde",
  "personas": 2
}
```

La solicitud debe enviarse con la cookie de una sesión activa.

La respuesta esperada es `201 Created`, con la reserva creada y el estado `pendiente`.

### Proteger las operaciones de escritura

Para comprobar la protección, se deben enviar solicitudes POST, PUT, PATCH y DELETE sin una cookie de sesión.

La respuesta esperada para esas operaciones es:

```http
401 Unauthorized
```

Las consultas GET siguen respondiendo normalmente sin iniciar sesión.

Para las pruebas web también se comprobó el envío de un POST a `/reservas` sin sesión, utilizando `x-www-form-urlencoded`. La respuesta original fue `303 See Other`, con:

```http
Location: /auth/login
```

Esto demuestra que el middleware bloquea la operación antes de que llegue al controlador de creación.

## 14. Matriz de resultados de las pruebas

En esta sección se registran los resultados comprobados durante las pruebas en el navegador, Postman, MongoDB Compass y la terminal.

| Caso probado | Resultado esperado | Resultado observado |
|---|---|---|
| `npm run format` | Sin errores de formato | Ejecutado correctamente |
| `npm run check` | Prettier y ESLint sin errores | Aprobado |
| `npm run comprobardb` | Conexión con MongoDB correcta | Aprobado |
| Inicio de la aplicación | Servidor disponible en el puerto 3000 | Correcto |
| Registro web | Usuario creado y redirección al login | Correcto |
| Contraseña almacenada | Hash bcrypt, no texto plano | Comprobado en Compass |
| Login web | Inicio de sesión y acceso al listado | Correcto |
| Mantener sesión al actualizar la página | Usuario sigue autenticado | Correcto |
| Acceso al formulario protegido sin sesión | Redirección al login | Correcto |
| Logout web | Sesión cerrada | Correcto |
| Registro API | 201 y usuario sin hash en la respuesta | Correcto |
| Registro duplicado | 409 | Correcto |
| Contraseña corta | 400 | Correcto |
| Correo electrónico inválido durante el registro | 400 | Correcto |
| Email inválido durante el inicio de sesión | 400 | Correcto |
| Credenciales incorrectas con datos válidos | 401 | Correcto |
| Login API | 200 y cookie de sesión | Correcto |
| Consulta de sesión activa | 200 con los datos del usuario | Correcto |
| Reinicio de Node.js con sesión vigente | La sesión continúa activa | 200 con el mismo usuario |
| Logout API | 204 sin cuerpo | Correcto |
| Consulta después del logout | 401, sin sesión activa | Correcto |
| POST API sin sesión | 401 | Correcto |
| PUT API sin sesión | 401 | Correcto |
| PATCH API sin sesión | 401 | Correcto |
| DELETE API sin sesión | 401 | Correcto |
| POST web sin sesión | 303 hacia `/auth/login` | Correcto |
| Listado web sin sesión | Acceso público | Correcto |
| Detalle web sin sesión | Acceso público | Correcto |
| Consulta API sin sesión | 200 | Correcto |
| Alta de reserva autenticado | 201 | Correcto |
| Consulta de reserva por ID | 200 | Correcto |
| Modificación parcial de estado | 200 y estado actualizado | Correcto |
| Eliminación de reserva | 204 | Correcto |
| Consulta de reserva eliminada | 404 | Correcto |

### Independencia de las cookies del navegador y Postman

Las sesiones se identifican mediante la cookie `reservas.sid`. La cookie que guarda el navegador pertenece a ese navegador y no se comparte automáticamente con Postman. Del mismo modo, la cookie que conserva Postman no inicia sesión en el navegador.

Por eso, para probar una operación protegida desde cada entorno, primero hay que iniciar sesión en ese mismo entorno y conservar allí su cookie. Esta separación evita confundir una sesión iniciada en el navegador con otra iniciada desde Postman.

### Prueba de persistencia de la sesión

Se comprobó que la sesión se mantiene después de reiniciar el servidor.

El procedimiento fue:

1. Inicié sesión mediante Postman.
2. Consulté `GET /api/auth/sesion` y obtuve `200 OK`.
3. Reinicié Node.js sin cerrar la sesión.
4. Volví a consultar `GET /api/auth/sesion`.
5. La API respondió nuevamente `200 OK` con el mismo usuario.

Con esta prueba comprobé que la sesión no depende solamente de la memoria del proceso de Node.js, sino que se recupera desde MongoDB.

### Prueba de cierre de sesión

También comprobé el cierre de sesión desde la API:

1. Envié `POST /api/auth/salir`.
2. La API respondió `204 No Content`.
3. Consulté nuevamente `GET /api/auth/sesion`.
4. La API respondió `401 Unauthorized`.

Esto demuestra que la sesión fue destruida y dejó de estar disponible.

### Prueba de protección de las operaciones web

Se realizó un POST a:

```text
http://localhost:3000/reservas
```

Sin una sesión activa y enviando los campos del formulario mediante `x-www-form-urlencoded`.

El resultado fue:

```http
303 See Other
Location: /auth/login
```

De esta manera se comprobó que el middleware `exigirSesion` impide crear una reserva desde el formulario cuando el usuario no está autenticado.

## 15. Cosas que fallaron durante el desarrollo y cómo las arreglé

Durante el desarrollo aparecieron algunos problemas que tuve que corregir.

| Qué pasaba | Qué hice |
|---|---|
| La configuración inicial de connect-mongo no era compatible con la versión instalada | Actualicé a connect-mongo 6 y adapté la importación del módulo |
| La importación de connect-mongo no exponía directamente el constructor esperado | Utilicé `require("connect-mongo").default` |
| Era necesario compartir la conexión MongoDB con el almacenamiento de sesiones | Reutilicé el cliente de MongoDB obtenido desde la conexión de Mongoose |
| La consulta de sesión sin autenticación devolvía un objeto con usuario nulo y código 200 | Modifiqué el controlador para responder 401 cuando no existe una sesión activa |
| Era necesario evitar que las operaciones de escritura se ejecutaran sin autenticación | Incorporé el middleware `exigirSesion` en las rutas protegidas |
| Había que conservar la sesión después de reiniciar Node.js | Configuré connect-mongo para almacenar las sesiones en la colección `sesiones` |
| Había que evitar que la contraseña quedara guardada en texto plano | Incorporé bcrypt para generar y comparar hashes |
| El inicio de sesión devolvía 401 tanto para datos inválidos como para credenciales incorrectas | Separé ambos casos: datos inválidos responden 400 y credenciales incorrectas responden 401 |

Una cuestión importante fue diferenciar el almacenamiento de usuarios del almacenamiento de sesiones. El usuario representa una cuenta registrada, mientras que la sesión representa una autenticación activa.

También fue importante proteger las operaciones de escritura antes de que llegaran a las validaciones y a los controladores.

## 16. Conclusión

Con este trabajo incorporé autenticación y sesiones persistentes a la aplicación de reservas de salas de estudio.

La aplicación ahora permite registrar usuarios, almacenar los hashes de sus contraseñas mediante bcrypt, iniciar sesión, mantener la autenticación mediante cookies y cerrar la sesión de forma controlada.

También incorporé un almacenamiento persistente de sesiones en MongoDB Atlas mediante connect-mongo.

Las operaciones de escritura de reservas están protegidas tanto en la aplicación web como en la API. En cambio, las consultas de lectura continúan siendo públicas.

Se conserva el CRUD completo, la búsqueda por estudiante, los filtros, el ordenamiento y la paginación desarrollados en los trabajos anteriores.

Finalmente, se comprobaron las operaciones principales y los casos de acceso con y sin sesión, incluyendo la persistencia de la sesión después de reiniciar el servidor.

El proyecto mantiene la separación entre modelos, servicios, controladores, rutas y middlewares, permitiendo continuar ampliando la aplicación en los siguientes trabajos prácticos.
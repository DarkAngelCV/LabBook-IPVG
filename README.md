# LabBook IPVG

Sistema web para la gestión de equipos de laboratorio y solicitudes de préstamos del Instituto Profesional Virginio Gómez.

## Descripción del proyecto

LabBook IPVG permite administrar equipos de laboratorio y gestionar solicitudes de préstamo entre usuarios con distintos roles. El sistema controla el ciclo de vida de las solicitudes y los préstamos, manteniendo un registro de los movimientos y estados de los equipos

## Tecnologías utilizadas

### Frontend
- Angular 22
- TypeScript
- HTML5 y CSS3
- HttpClient

### Backend
- Node.js
- Express 5
- MySQL 8
- JWT para autenticación
- bcryptjs para el manejo seguro de contraseñas

## Funcionalidades principales

- Registro e inicio de sesión de usuarios.
- Autenticación mediante JWT.
- Control de acceso según roles.
- Registro, consulta y gestión de equipos.
- Catálogo de equipos disponibles.
- Creación, aprobación, rechazo y cancelación de solicitudes.
- Rechazo automático de otras solicitudes pendientes cuando se aprueba una solicitud para un equipo.
- Creación y gestión de préstamos.
- Confirmación del retiro y registro de devolución de equipos.
- Validaciones de permisos y reglas de negocio en el backend.
- Conservación del historial de equipos y préstamos mediante cambios de estado.

## Estructura del proyecto

```text
LabBook-IPVG/
├── backend/
│   ├── pruebas/
│   ├── src/
│   │   ├── config/
│   │   ├── middlewares/
│   │   └── routes/
│   ├── .env.example
│   ├── .gitignore
│   └── package.json
├── database/
│   └── labbook_ipvg.sql
├── frontend/
│   ├── src/
│   ├── package.json
│   └── README.md
├── .gitignore
└── README.md
```

## Requisitos previos

## Requisitos previos

- Node.js 24.
- npm 11.
- Angular CLI 22.
- MySQL 8.
- Navegador web actualizado.

## Instalación y configuración

### 1. Base de datos

1. Iniciar el servidor MySQL.
2. Crear e importar la base de datos utilizando el archivo `database/labbook_ipvg.sql`.
3. Verificar que la base de datos se encuentre disponible.

### 2. Backend

Ingresar a la carpeta:

```bash
cd backend
```

Instalar las dependencias:

```bash
npm install
```

Crear un archivo `.env` tomando como referencia `.env.example` y configurar los datos de conexión a MySQL y la clave secreta JWT.

Iniciar el servidor en modo desarrollo:

```bash
npm run dev
```

El backend estará disponible en:

`http://localhost:3000`

### 3. Frontend

Abrir otra terminal e ingresar a la carpeta:

```bash
cd frontend
```

Instalar las dependencias:

```bash
npm install
```

Iniciar la aplicación:

```bash
npm start
```

La aplicación estará disponible en:

`http://localhost:4200`

## Pruebas realizadas

Se realizaron pruebas mediante scripts de JavaScript ubicados en `backend/pruebas`, ejecutados desde la terminal con Node.js.

Las pruebas realizadas incluyen:

| Archivo | Verificación |
|---|---|
| `registro.test.js` | Registro de usuarios. |
| `login.test.js` | Inicio de sesión y autenticación. |
| `perfil.test.js` | Acceso al perfil protegido. |
| `equipos.test.js` | Registro y gestión de equipos. |
| `equipos-seguridad.test.js` | Validación de permisos sobre equipos. |
| `solicitudes.test.js` | Creación y gestión de solicitudes. |
| `prestamos.test.js` | Gestión del ciclo de vida de los préstamos. |
| `retiro-duplicado.test.js` | Prevención de retiros duplicados. |
| `devolucion-duplicada.test.js` | Prevención de devoluciones duplicadas. |
| `crear-encargado.js` | Creación de un usuario encargado para las pruebas. |

Para ejecutar una prueba, ingresar a `backend` y utilizar:

```bash
node pruebas/login.test.js
```

Las pruebas de reglas de negocio también verificaron respuestas HTTP de error cuando se intentaron realizar operaciones no permitidas, por ejemplo, solicitudes duplicadas, retiros repetidos y devoluciones de préstamos que no estaban en curso.

Además, se verificó la compilación del frontend mediante:

```bash
npm run build
```

La compilación finalizó correctamente.

## Seguridad

- Las contraseñas se almacenan utilizando bcryptjs.
- Las rutas protegidas requieren autenticación mediante JWT.
- Los permisos se validan según el rol del usuario.
- Las operaciones críticas y reglas de negocio se validan en el backend.
- Se evita la eliminación física de registros necesarios para conservar el historial.
- Las credenciales y variables de entorno se mantienen fuera del repositorio mediante archivos `.gitignore`.

## Declaración de uso de inteligencia artificial

Durante el desarrollo del proyecto se utilizó ChatGPT como herramienta de apoyo.

La inteligencia artificial se utilizó para orientar la organización del proyecto, proponer soluciones de programación, apoyar la construcción y revisión de código, explicar errores, colaborar en la depuración del backend y frontend, y ayudar con la elaboración y corrección de la documentación.

Las propuestas y fragmentos de código entregados por la herramienta fueron revisados, adaptados e integrados al proyecto durante su desarrollo

## Autor

Cristian Vasquez
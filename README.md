# API Express con Autenticación y Autorización Integradas

API RESTful construida con Express, Mongoose, Passport (Local Strategy) y JWT. Incluye registro y login de usuarios, protección de rutas con JWT y control de acceso basado en roles (`user` / `admin`).

---

## Tabla de Contenidos

1. [Tecnologías](#tecnologías)
2. [Estructura del Proyecto](#estructura-del-proyecto)
3. [Instalación y Configuración](#instalación-y-configuración)
4. [Variables de Entorno](#variables-de-entorno)
5. [Ejecutar la API](#ejecutar-la-api)
6. [Flujo de Autenticación y Autorización](#flujo-de-autenticación-y-autorización)
7. [Endpoints](#endpoints)
8. [Uso del Token JWT](#uso-del-token-jwt)
9. [Colección Postman](#colección-postman)

---

## Tecnologías

| Paquete            | Versión  | Uso                                  |
|--------------------|----------|--------------------------------------|
| express            | ^5.x     | Framework web                        |
| mongoose           | ^9.x     | ODM para MongoDB                     |
| bcrypt             | ^6.x     | Hash seguro de contraseñas           |
| jsonwebtoken       | ^9.x     | Generación y verificación de JWT     |
| passport           | latest   | Middleware de autenticación          |
| passport-local     | latest   | Estrategia con email y contraseña    |
| passport-jwt       | latest   | Estrategia basada en JWT             |
| dotenv             | latest   | Gestión de variables de entorno      |
| cookie-parser      | latest   | Parseo y firma de cookies            |
| cors               | latest   | Control de orígenes cruzados         |

---

## Estructura del Proyecto

```
backen2/
├── src/
│   ├── app.js                 ← Configuración de Express, middleware y rutas
│   ├── config/
│   │   ├── database.js        ← Conexión a MongoDB con Mongoose
│   │   └── passport.js        ← Estrategias Local y JWT de Passport
│   ├── middleware/
│   │   ├── auth.js            ← generateToken() + protectRoutes()
│   │   └── roles.js           ← roleMiddleware(...roles)
│   ├── models/
│   │   └── User.js            ← Esquema Mongoose del usuario
│   └── routes/
│       ├── auth.js            ← /api/auth  (register, login, logout)
│       └── users.js           ← /api/users (perfil, admin)
├── postman/
│   └── API_Auth_Collection.postman_collection.json
├── server.js                  ← Punto de entrada (inicia el servidor)
├── .env                       ← Variables de entorno (NO subir a git)
├── .env.example               ← Plantilla de variables de entorno
├── .gitignore
└── package.json
```

---

## Instalación y Configuración

### Prerrequisitos

- Node.js ≥ 18
- MongoDB local en `mongodb://127.0.0.1:27017` **o** una URI de MongoDB Atlas

### Pasos

```bash
# 1. Clonar o descargar el repositorio
cd backen2

# 2. Instalar dependencias
npm install

# 3. Copiar la plantilla de variables de entorno
cp .env.example .env

# 4. Editar .env con tus valores reales (ver sección Variables de Entorno)
```

---

## Variables de Entorno

| Variable         | Descripción                                          | Ejemplo                       |
|-----------------|------------------------------------------------------|-------------------------------|
| `PORT`           | Puerto en que escucha el servidor                   | `3000`                        |
| `NODE_ENV`       | Entorno de ejecución                                | `development` / `production`  |
| `MONGO_URI`      | URI de conexión a MongoDB                           | `mongodb://127.0.0.1:27017/auth_api_db` |
| `JWT_SECRET`     | Secreto para firmar tokens JWT                      | cadena aleatoria larga        |
| `JWT_EXPIRES_IN` | Tiempo de expiración del token                      | `1h`, `7d`                    |
| `COOKIE_SECRET`  | Secreto para firmar cookies                         | cadena aleatoria larga        |
| `CLIENT_ORIGIN`  | Origen permitido por CORS                           | `http://localhost:5173`       |

> **Generar secretos seguros:**
> ```bash
> node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
> ```

---

## Ejecutar la API

```bash
# Modo producción
npm start

# Modo desarrollo con hot-reload (nodemon)
npm run dev
```

El servidor inicia en `http://localhost:3000` por defecto.

---

## Flujo de Autenticación y Autorización

```
Cliente                       API Express
  │                               │
  │  POST /api/auth/register      │
  │ ─────────────────────────────►│  1. Valida campos
  │                               │  2. Verifica email único
  │                               │  3. bcrypt.hash(password)
  │                               │  4. Crea usuario en MongoDB
  │◄─────────────────────────────-│  5. Devuelve { token, user }
  │
  │  POST /api/auth/login         │
  │ ─────────────────────────────►│  1. Passport LocalStrategy
  │                               │  2. Busca usuario por email
  │                               │  3. bcrypt.compare(password, hash)
  │                               │  4. jwt.sign({ userId, role })
  │                               │  5. Setea cookie firmada HttpOnly
  │◄──────────────────────────────│  6. Devuelve { token, user }
  │
  │  GET /api/users/profile       │
  │  Authorization: Bearer <JWT>  │
  │ ─────────────────────────────►│  1. protectRoutes() extrae token
  │                               │  2. jwt.verify(token, JWT_SECRET)
  │                               │  3. req.user = { userId, role }
  │◄──────────────────────────────│  4. Devuelve { user }
  │
  │  GET /api/users/admin/all     │
  │  Authorization: Bearer <JWT>  │
  │ ─────────────────────────────►│  1. protectRoutes() verifica JWT
  │                               │  2. roleMiddleware('admin')
  │                               │     verifica req.user.role
  │◄──────────────────────────────│  3. 200 OK o 403 Acceso denegado
```

---

## Endpoints

### Auth — `/api/auth`

| Método | Ruta         | Descripción                          | Auth requerida |
|--------|--------------|--------------------------------------|---------------|
| POST   | `/register`  | Registra un nuevo usuario            | No            |
| POST   | `/login`     | Autentica y devuelve JWT             | No            |
| POST   | `/logout`    | Elimina la cookie de sesión          | No            |

**Body de registro (`/register`):**
```json
{
  "first_name": "Juan",
  "last_name": "Pérez",
  "email": "juan@example.com",
  "password": "password123",
  "role": "user"
}
```

**Body de login (`/login`):**
```json
{
  "email": "juan@example.com",
  "password": "password123"
}
```

---

### Usuarios — `/api/users`

| Método | Ruta                    | Descripción                          | Roles permitidos |
|--------|-------------------------|--------------------------------------|-----------------|
| GET    | `/profile`              | Devuelve el perfil del usuario       | `user`, `admin` |
| PUT    | `/profile`              | Actualiza first_name y last_name     | `user`, `admin` |
| GET    | `/admin/all`            | Lista todos los usuarios             | `admin`         |
| DELETE | `/admin/:id`            | Elimina un usuario por ID            | `admin`         |
| PATCH  | `/admin/:id/role`       | Cambia el rol de un usuario          | `admin`         |

---

## Uso del Token JWT

### Opción A — Header `Authorization` (recomendado para APIs)

```http
GET /api/users/profile
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Opción B — Cookie firmada (automática tras el login)

El servidor establece automáticamente la cookie `currentUser` firmada. Los navegadores la envían en cada petición al mismo dominio sin configuración adicional.

### Estructura del payload JWT decodificado:

```json
{
  "userId": "664a1b2c3d4e5f6789012345",
  "role": "user",
  "iat": 1714000000,
  "exp": 1714003600
}
```

---

## Colección Postman

El archivo `postman/API_Auth_Collection.postman_collection.json` contiene **12 requests** listos para importar:

### Importar en Postman:
1. Abre Postman → **Import**
2. Selecciona el archivo `postman/API_Auth_Collection.postman_collection.json`
3. La colección usa la variable `{{base_url}}` = `http://localhost:3000`
4. Los tests automáticos guardan el `token` y `admin_token` en variables de colección

### Flujo de prueba recomendado:
1. `0. API Root` — verifica que el servidor responde
2. `1. Registro de usuario` — crea un usuario normal y guarda el token
3. `2. Registro de admin` — crea un usuario admin y guarda el admin_token
4. `3. Login exitoso` — refresca el token de usuario
5. `5. Login admin` — refresca el admin_token
6. `7. Ver perfil (con token)` — ruta protegida con JWT ✓
7. `8. Ver perfil (sin token)` — espera 401 ✓
8. `10. Listar usuarios (admin)` — ruta solo para admin ✓
9. `11. Listar usuarios sin admin` — espera 403 ✓
10. `4. Login fallido` — espera 401 ✓

---

## Seguridad implementada

- **Contraseñas**: hasheadas con `bcrypt` (10 salt rounds), nunca almacenadas en texto plano.
- **JWT**: firmado con `HS256`, expiración configurable, payload mínimo (`userId`, `role`).
- **Cookies**: `HttpOnly`, `Signed`, `SameSite: Strict`, `Secure` en producción.
- **CORS**: configurado para aceptar solo el origen definido en `CLIENT_ORIGIN`.
- **Roles**: middleware dedicado que verifica el rol antes de acceder a rutas sensibles.
- **Respuestas de error**: mensajes genéricos para evitar enumeración de usuarios.
- **toJSON**: el hash de contraseña se elimina automáticamente de todas las respuestas JSON.

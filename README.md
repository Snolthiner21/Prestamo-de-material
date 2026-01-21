# School Material Monitoring Dashboard

Sistema de monitoreo y gestión de material escolar desarrollado con TypeScript, Node.js, Express, PostgreSQL, React y Vite.

## 🚀 Características

- **Autenticación**: Sistema de login con JWT
- **Dashboard**: Estadísticas y actividad reciente
- **Gestión de Materiales**: CRUD completo con monitoreo de stock
- **Registros**: Gestión de préstamos y devoluciones
- **Búsqueda por Folio**: Búsqueda rápida de registros
- **Alertas**: Sistema de notificaciones para materiales próximos a expirar
- **Historial**: Auditoría completa de todas las acciones

## 📋 Requisitos Previos

- Node.js 18+ 
- PostgreSQL 12+
- npm o yarn

## 🛠️ Instalación

### Backend

```bash
# Instalar dependencias
npm install

# Configurar variables de entorno
# Edita el archivo .env y agrega tu contraseña de PostgreSQL
# DB_PASSWORD=tu_contraseña_aqui
# DB_NAME=postgres

# El esquema Almacen_Prefectura ya debe existir en tu base de datos
# No es necesario ejecutar migraciones

# Iniciar servidor de desarrollo
npm run dev
```

El backend estará disponible en `http://localhost:3000`

### Frontend

```bash
# Navegar al directorio frontend
cd frontend

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev
```

El frontend estará disponible en `http://localhost:5173`

## 📊 Base de Datos

El sistema utiliza PostgreSQL con el esquema **Almacen_Prefectura** que contiene las siguientes tablas:

- **materiales**: Inventario de materiales
- **registro**: Préstamos y devoluciones
- **usuarios**: Usuarios del sistema
- **alertas**: Notificaciones y alertas
- **historicos**: Auditoría de acciones

### Configuración de Base de Datos

```
Host: localhost
Port: 5432
Database: postgres
Schema: Almacen_Prefectura
Username: admin
Password: **** (configurar en .env)
```

**Nota**: El esquema ya debe estar creado en tu base de datos PostgreSQL. El proyecto se conecta al esquema existente.

## 🔑 Credenciales de Prueba

Puedes crear un usuario administrador usando el endpoint `/api/auth/register`:

```json
{
  "txt_login": "admin",
  "txt_password": "admin123",
  "txt_tipo_usuario": "admin",
  "txt_correo": "admin@escuela.com",
  "txt_nombre": "Administrador"
}
```

O ejecutar el script `test-data.sql` para insertar datos de prueba (usuarios y materiales).

## 📁 Estructura del Proyecto

```
void-oort/
├── src/                    # Backend
│   ├── controllers/        # Controladores de API
│   ├── db/                 # Configuración de base de datos
│   ├── middleware/         # Middleware de Express
│   ├── models/             # Modelos y validaciones Zod
│   ├── routes/             # Rutas de API
│   ├── utils/              # Utilidades
│   └── index.ts            # Punto de entrada
├── frontend/               # Frontend React
│   ├── src/
│   │   ├── components/     # Componentes reutilizables
│   │   ├── context/        # Context API
│   │   ├── pages/          # Páginas principales
│   │   ├── services/       # Servicios API
│   │   └── types/          # Tipos TypeScript
│   └── package.json
└── package.json
```

## 🔄 API Endpoints

### Autenticación
- `POST /api/auth/register` - Registrar usuario
- `POST /api/auth/login` - Iniciar sesión
- `GET /api/auth/profile` - Obtener perfil

### Materiales
- `GET /api/materials` - Listar materiales
- `GET /api/materials/:id` - Obtener material
- `POST /api/materials` - Crear material
- `PUT /api/materials/:id` - Actualizar material
- `DELETE /api/materials/:id` - Eliminar material

### Registros
- `GET /api/registros` - Listar registros
- `GET /api/registros/folio/:folio` - Buscar por folio
- `POST /api/registros` - Crear registro
- `PUT /api/registros/:id/status` - Actualizar estado

### Dashboard
- `GET /api/dashboard/stats` - Estadísticas
- `GET /api/dashboard/recent-activity` - Actividad reciente

### Alertas
- `GET /api/alertas` - Listar alertas
- `GET /api/alertas/unread-count` - Contador de no leídas
- `PUT /api/alertas/:id/read` - Marcar como leída

## 🎨 Tecnologías

### Backend
- TypeScript
- Node.js
- Express
- PostgreSQL
- Drizzle ORM
- Zod (validación)
- JWT (autenticación)
- bcryptjs (encriptación)

### Frontend
- React 18
- TypeScript
- Vite
- TailwindCSS
- React Router
- Axios
- Lucide Icons

## 📝 Notas de Desarrollo

- El sistema usa soft delete para materiales (campo `activo`)
- Las contraseñas se hashean con bcrypt
- Los tokens JWT expiran en 7 días
- El sistema registra todas las acciones en la tabla `historicos`

## 🤝 Contribuir

Este proyecto está en desarrollo activo. Las contribuciones son bienvenidas.

## 📄 Licencia

ISC

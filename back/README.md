# BeybladePeru - Backend

Backend de la plataforma BeybladePeru construido con Node.js, TypeScript, Express y Prisma.

## 🛠️ Stack Tecnológico

- **Runtime**: Node.js
- **Lenguaje**: TypeScript
- **Framework**: Express
- **ORM**: Prisma
- **Base de datos**: MySQL
- **Autenticación**: JWT (jsonwebtoken)
- **Email**: Brevo (SendinBlue)
- **Almacenamiento**: Cloudinary (imágenes)
- **Validación**: Zod

## 📁 Estructura del Proyecto

```
back/
├── database/              # Capa de datos (separada de lógica de negocio)
│   ├── prisma/
│   │   ├── schema.prisma      # Esquema de la base de datos
│   │   ├── seed.ts            # Script para datos iniciales
│   │   └── migrations/        # Historial de migraciones
│   └── src/
│       ├── lib/
│       │   └── prisma.ts      # Cliente de Prisma (Singleton)
│       └── services/          # Lógica de negocio (datos)
│           ├── user.service.ts
│           ├── event.service.ts
│           ├── ranking.service.ts
│           ├── comment.service.ts
│           └── verification.service.ts
├── src/                   # Capa de aplicación (API REST)
│   ├── controllers/       # Controladores (lógica HTTP)
│   │   └── auth.controller.ts
│   ├── routes/            # Definición de endpoints
│   │   ├── index.ts
│   │   └── auth.routes.ts
│   ├── middlewares/       # Middlewares (auth, errores, validación)
│   │   ├── auth.middleware.ts
│   │   └── error.middleware.ts
│   ├── validators/        # Validación con Zod
│   │   └── auth.validator.ts
│   ├── dtos/              # Data Transfer Objects
│   │   ├── auth.dto.ts
│   │   └── common.dto.ts
│   ├── utils/             # Funciones helper
│   │   ├── jwt.util.ts
│   │   ├── bcrypt.util.ts
│   │   └── email.util.ts
│   ├── config/            # Configuración
│   │   └── brevo.config.ts
│   ├── templates/         # Plantillas HTML de emails
│   │   └── emails/
│   │       ├── verification-code.html
│   │       ├── password-reset.html
│   │       └── welcome.html
│   ├── types/             # Tipos TypeScript
│   │   └── express.d.ts
│   └── index.ts           # Punto de entrada del servidor
├── .env                   # Variables de entorno (NO SUBIR A GIT)
├── .env.example           # Ejemplo de variables
├── TESTING.md             # Guía para probar sin frontend
├── package.json
└── tsconfig.json
```

## 🚀 Instalación y Configuración

### 1. Instalar dependencias

```powershell
cd back
npm install
```

### 2. Configurar variables de entorno

Copia `.env.example` a `.env` (ya existe un `.env` configurado):

Variables importantes:
- `DATABASE_URL`: conexión a MySQL
- `JWT_SECRET`: clave secreta para JWT (min 32 caracteres)
- `BREVO_API_KEY`: API key de Brevo ([crear cuenta aquí](https://www.brevo.com/))
- `PORT`: puerto del servidor (default: 3000)

### 3. Crear la base de datos

En MySQL, crea la base de datos:

```sql
CREATE DATABASE beybladeperudb CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 4. Ejecutar migraciones

```powershell
npm run prisma:migrate
```

### 5. Ejecutar seed (datos iniciales)

```powershell
npm run prisma:seed
```

### 6. Iniciar servidor

```powershell
npm run dev
```

El servidor estará en: `http://localhost:3000`

### 7. **Probar la API sin frontend**

Lee la guía completa en **[TESTING.md](./TESTING.md)** con ejemplos de cURL, Postman y REST Client.

## 📊 Modelos de Datos

### User
- Beybladers y administradores
- Bleyder ID único (formato: BPR-000001)
- **Sin campo totalPoints**: los puntos se calculan dinámicamente

### Event
- Información de eventos (nombre, fecha, lugar, categoría)
- Estados: UPCOMING, ONGOING, COMPLETED
- Soporta comentarios (foro)

### EventRegistration
- Relación many-to-many entre User y Event
- Estados: PENDING, APPROVED, REJECTED
- Previene inscripciones duplicadas

### EventResult
- Resultados finales de eventos (posición y puntos)
- Fuente de verdad para cálculo de rankings

### Comment
- Sistema de comentarios anidados (foro)
- Soporta respuestas (hilos)

### News
- Noticias/blog del sitio

## 🧮 Cálculo de Rankings

Los rankings **NO** se almacenan en la base de datos. Se calculan dinámicamente:

### Ranking Global

```typescript
import { getGlobalRanking } from "./services/ranking.service";

const top10 = await getGlobalRanking(10);
// Retorna los 10 usuarios con más puntos
```

### Ranking por Categoría

```typescript
import { getRankingByCategory } from "./services/ranking.service";

const kidsTop10 = await getRankingByCategory("KIDS", 10);
// Solo cuenta puntos de eventos KIDS
```

### Puntos de un Usuario

```typescript
import { getUserTotalPoints } from "./services/user.service";

const points = await getUserTotalPoints(userId);
// Suma todos los puntos de EventResult
```

## 💡 Principios de Diseño

### SOLID

- **Single Responsibility**: cada servicio tiene una única responsabilidad
- **Open/Closed**: fácil de extender sin modificar código existente
- **Liskov Substitution**: interfaces consistentes
- **Interface Segregation**: servicios pequeños y específicos
- **Dependency Inversion**: dependemos de abstracciones (Prisma Client)

### Patrones Aplicados

- **Repository Pattern**: servicios encapsulan acceso a datos
- **Singleton**: única instancia de PrismaClient
- **Transaction Script**: operaciones complejas en transacciones

## 🔒 Seguridad

- Contraseñas hasheadas con bcrypt (10 rounds)
- Variables sensibles en `.env` (no en código)
- Validación de permisos (usuario solo puede editar sus comentarios)

## 📝 Scripts Disponibles

```powershell
npm run dev              # Desarrollo con hot-reload (tsx watch)
npm run build            # Compilar TypeScript a JavaScript
npm start                # Ejecutar versión compilada
npm run prisma:generate  # Generar Prisma Client
npm run prisma:migrate   # Crear nueva migración
npm run prisma:seed      # Ejecutar seed
npm run prisma:studio    # Abrir Prisma Studio (GUI)
```

## 🔄 Lo que ya está implementado

✅ **Base de datos completa**
- Modelos: User, Event, EventRegistration, EventResult, Comment, News, VerificationToken
- Migraciones ejecutadas
- Seeds con datos de prueba

✅ **Sistema de autenticación JWT**
- Registro de usuarios con envío de código de verificación
- Login con generación de token JWT
- Verificación de email con código de 6 dígitos
- Recuperación de contraseña
- Middleware de autenticación (requireAuth, requireAdmin)

✅ **Servicio de Email (Brevo)**
- Envío de códigos de verificación
- Plantillas HTML personalizables
- Soporte para password reset y bienvenida

✅ **Validación con Zod**
- Validación de registros, login, verificación
- Mensajes de error descriptivos

✅ **Endpoints REST funcionando**
- POST `/api/auth/register` - Registrar usuario
- POST `/api/auth/login` - Iniciar sesión
- POST `/api/auth/verify-email` - Verificar email
- POST `/api/auth/request-password-reset` - Solicitar reseteo
- POST `/api/auth/reset-password` - Resetear contraseña
- GET `/api/auth/me` - Obtener perfil (protegido)

✅ **Manejo de errores**
- Middleware global de errores
- Respuestas consistentes
- 404 para rutas no encontradas

## 🔜 Próximos Pasos

1. Implementar controladores de torneos, rankings, comentarios
2. Agregar paginación a los listados
3. Documentación API con Swagger/OpenAPI
4. Integración con Cloudinary para avatares
5. Tests unitarios y de integración
6. Rate limiting para prevenir abuso

## 📚 Recursos

- [Prisma Docs](https://www.prisma.io/docs)
- [Express + TypeScript](https://expressjs.com/)
- [MySQL](https://dev.mysql.com/doc/)

---

**Nota**: Este es un proyecto educativo. Sigue buenas prácticas de seguridad en producción.

# BeybladePeru - Backend

Backend de la plataforma BeybladePeru construido con Node.js, TypeScript, Express y Prisma.

## 🛠️ Stack Tecnológico

- **Runtime**: Node.js
- **Lenguaje**: TypeScript
- **Framework**: Express (se configurará próximamente)
- **ORM**: Prisma
- **Base de datos**: MySQL
- **Autenticación**: JWT (a implementar)
- **Almacenamiento**: Cloudinary (imágenes)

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
│           ├── tournament.service.ts
│           ├── ranking.service.ts
│           └── comment.service.ts
├── src/                   # (próximamente: rutas, controladores, middlewares)
│   ├── controllers/       # (próximamente)
│   ├── routes/            # (próximamente)
│   ├── middlewares/       # (próximamente)
│   └── index.ts           # (próximamente)
├── .env                   # Variables de entorno (NO SUBIR A GIT)
├── .env.example           # Ejemplo de variables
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

Copia `.env.example` a `.env` y configura tus variables:

```powershell
cp .env.example .env
```

Edita `.env` con tus credenciales:

```env
DATABASE_URL="mysql://usuario:password@localhost:3306/beybladeperu_db"
PORT=4000
NODE_ENV=development
```

### 3. Crear la base de datos

En MySQL, crea la base de datos:

```sql
CREATE DATABASE beybladeperu_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 4. Ejecutar migraciones

```powershell
npm run prisma:migrate
```

Este comando:
- Crea las tablas en la base de datos
- Genera el Prisma Client
- Guarda el historial de migraciones en `database/prisma/migrations/`

### 5. Ejecutar seed (datos iniciales)

```powershell
npm run prisma:seed
```

Esto crea:
- 1 usuario admin (admin@beybladeperu.com / admin123)
- 3 usuarios de ejemplo
- 3 torneos
- Inscripciones y resultados de ejemplo
- Comentarios y noticias

### 6. Verificar la base de datos (opcional)

Prisma Studio te permite ver y editar datos visualmente:

```powershell
npm run prisma:studio
```

## 📊 Modelos de Datos

### User
- Beybladers y administradores
- Beyder ID único (formato: BPR-000001)
- **Sin campo totalPoints**: los puntos se calculan dinámicamente

### Tournament
- Información de torneos (nombre, fecha, lugar, categoría)
- Soporta comentarios (foro)

### TournamentRegistration
- Relación many-to-many entre User y Tournament
- Previene inscripciones duplicadas

### TournamentResult
- Resultados finales de torneos (posición y puntos)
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
// Solo cuenta puntos de torneos KIDS
```

### Puntos de un Usuario

```typescript
import { getUserTotalPoints } from "./services/user.service";

const points = await getUserTotalPoints(userId);
// Suma todos los puntos de TournamentResult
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

## 🔄 Próximos Pasos

1. Crear controladores y rutas con Express
2. Implementar autenticación JWT
3. Validación con Zod
4. Middleware de autorización (admin/user)
5. Integración con Cloudinary
6. Documentación API (Swagger)
7. Tests unitarios y de integración

## 📚 Recursos

- [Prisma Docs](https://www.prisma.io/docs)
- [Express + TypeScript](https://expressjs.com/)
- [MySQL](https://dev.mysql.com/doc/)

---

**Nota**: Este es un proyecto educativo. Sigue buenas prácticas de seguridad en producción.

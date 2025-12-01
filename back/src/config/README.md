# Config (Configuración)

Archivos de configuración de la aplicación.

## Responsabilidades
- Cargar variables de entorno
- Configurar servicios externos
- Constantes de la aplicación

## Estructura esperada
```
config/
├── env.config.ts        # Validación y export de variables de entorno
├── database.config.ts   # Configuración de Prisma (opcional)
├── cloudinary.config.ts # Configuración de Cloudinary
├── email.config.ts      # Configuración de Nodemailer
└── constants.ts         # Constantes de la app
```

## Ejemplo - env.config.ts
```typescript
import { z } from "zod";
import dotenv from "dotenv";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.string().transform(Number).default("4000"),
  DATABASE_URL: z.string().url(),
  JWT_SECRET: z.string().min(32),
  CLOUDINARY_CLOUD_NAME: z.string(),
  CLOUDINARY_API_KEY: z.string(),
  CLOUDINARY_API_SECRET: z.string(),
  EMAIL_HOST: z.string(),
  EMAIL_PORT: z.string().transform(Number),
  EMAIL_USER: z.string().email(),
  EMAIL_PASSWORD: z.string(),
});

export const env = envSchema.parse(process.env);
```

## Ejemplo - constants.ts
```typescript
export const TOURNAMENT_CATEGORIES = [
  "X_STANDARD",
  "NO_META",
  "KIDS",
  "OPEN",
] as const;

export const VERIFICATION_CODE_EXPIRY_MINUTES = 15;
export const PASSWORD_RESET_CODE_EXPIRY_MINUTES = 30;
export const JWT_EXPIRY = "7d";

export const POINTS_BY_POSITION = {
  1: 100,
  2: 80,
  3: 60,
  4: 40,
  5: 30,
  6: 20,
  7: 15,
  8: 10,
} as const;
```

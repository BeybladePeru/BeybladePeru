# Utils (Utilidades)

Funciones helper reutilizables en toda la aplicación.

## Categorías

### 1. **Generadores**
- Generar tokens únicos
- Generar slugs
- Generar códigos aleatorios

### 2. **Formatters**
- Formatear fechas
- Formatear respuestas
- Formatear errores

### 3. **Helpers**
- Hash de passwords
- Validaciones custom
- Conversiones

### 4. **Email**
- Plantillas de email
- Envío de emails (Nodemailer)

## Estructura esperada
```
utils/
├── bcrypt.util.ts      # hashPassword, comparePassword
├── jwt.util.ts         # generateToken, verifyToken
├── slug.util.ts        # generateSlug
├── date.util.ts        # formatDate, isExpired
├── response.util.ts    # successResponse, errorResponse
└── email.util.ts       # sendEmail, templates
```

## Ejemplos

### bcrypt.util.ts
```typescript
import bcrypt from "bcrypt";

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
```

### jwt.util.ts
```typescript
import jwt from "jsonwebtoken";

export function generateToken(payload: object, expiresIn = "7d"): string {
  return jwt.sign(payload, process.env.JWT_SECRET!, { expiresIn });
}

export function verifyToken(token: string): any {
  return jwt.verify(token, process.env.JWT_SECRET!);
}
```

### response.util.ts
```typescript
export function successResponse<T>(data: T, message?: string) {
  return {
    success: true,
    data,
    message,
  };
}

export function errorResponse(error: string, statusCode = 400) {
  return {
    success: false,
    error,
    statusCode,
  };
}
```

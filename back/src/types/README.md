# Types (Tipos TypeScript)

Definiciones de tipos, interfaces y tipos globales.

## Responsabilidades
- Tipos compartidos entre módulos
- Extensiones de tipos de librerías (Express, etc.)
- Tipos de request/response personalizados

## Estructura esperada
```
types/
├── express.d.ts    # Extensiones de Express (req.user, etc.)
├── common.types.ts # Tipos comunes reutilizables
└── index.ts        # Export de todos los tipos
```

## Ejemplo - express.d.ts
```typescript
// Extiende el tipo Request de Express para agregar propiedades custom

import { JwtPayload } from "jsonwebtoken";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: number;
        email: string;
        role: "BEYBLADER" | "ADMIN";
      };
    }
  }
}

export {};
```

## Ejemplo - common.types.ts
```typescript
export type Nullable<T> = T | null;

export type Optional<T> = T | undefined;

export type ID = number;

export type Timestamp = Date | string;

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: Pagination;
}
```

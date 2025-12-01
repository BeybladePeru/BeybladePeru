# DTOs (Data Transfer Objects)

Los **DTOs** son objetos que definen la estructura de datos que se transfieren entre capas (request/response).

## Propósito
- Definir tipos TypeScript para requests y responses
- Documentar la API
- Type safety
- Separar modelo de BD de modelo de API

## Estructura esperada
```
dtos/
├── auth.dto.ts       # RegisterDTO, LoginDTO, VerifyEmailDTO
├── user.dto.ts       # CreateUserDTO, UpdateUserDTO, UserResponseDTO
├── tournament.dto.ts # CreateTournamentDTO, UpdateTournamentDTO
├── ranking.dto.ts    # RankingEntryDTO
└── common.dto.ts     # PaginationDTO, ResponseDTO<T>
```

## Ejemplo
```typescript
// dtos/auth.dto.ts

export interface RegisterDTO {
  email: string;
  password: string;
  nickname: string;
  firstName: string;
  lastName: string;
}

export interface LoginDTO {
  email: string;
  password: string;
}

export interface VerifyEmailDTO {
  userId: number;
  code: string;
}

export interface AuthResponseDTO {
  user: {
    id: number;
    bleyderId: string;
    email: string;
    nickname: string;
    emailVerified: boolean;
  };
  token: string;
}
```

## Ejemplo - Response genérico
```typescript
// dtos/common.dto.ts

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginationDTO {
  page: number;
  limit: number;
  total: number;
}
```

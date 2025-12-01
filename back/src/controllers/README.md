# Controllers (Controladores)

Los **controladores** son responsables de:
- Recibir las peticiones HTTP (req, res)
- Validar datos de entrada (con DTOs/validators)
- Llamar a los servicios de la capa de negocio (database/src/services)
- Formatear y enviar respuestas HTTP
- Manejar errores y códigos de estado

## Principios
- **Single Responsibility**: Cada controlador maneja un recurso específico
- **Thin Controllers**: La lógica de negocio va en services, no aquí
- **Error Handling**: Usa try/catch y pasa errores al middleware de errores

## Estructura esperada
```
controllers/
├── auth.controller.ts       # Login, register, verify email
├── user.controller.ts       # CRUD de usuarios, perfil
├── tournament.controller.ts # CRUD de torneos, inscripciones
├── ranking.controller.ts    # Rankings global y por categoría
├── comment.controller.ts    # Comentarios en torneos
└── news.controller.ts       # Noticias/blog
```

## Ejemplo
```typescript
import { Request, Response, NextFunction } from "express";
import { createUser } from "../../database/src/services/user.service";

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await createUser(req.body);
    res.status(201).json({ success: true, data: user });
  } catch (error) {
    next(error); // Pasa al middleware de errores
  }
}
```

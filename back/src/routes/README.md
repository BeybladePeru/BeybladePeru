# Routes (Rutas)

Las **rutas** definen los endpoints de la API y conectan las peticiones HTTP con los controladores.

## Responsabilidades
- Definir rutas HTTP (GET, POST, PUT, DELETE)
- Aplicar middlewares específicos (auth, validación)
- Agrupar rutas por recurso
- Registrar rutas en el app principal

## Estructura esperada
```
routes/
├── index.ts             # Punto de entrada, agrupa todas las rutas
├── auth.routes.ts       # /api/auth/*
├── user.routes.ts       # /api/users/*
├── tournament.routes.ts # /api/tournaments/*
├── ranking.routes.ts    # /api/rankings/*
├── comment.routes.ts    # /api/comments/*
└── news.routes.ts       # /api/news/*
```

## Ejemplo
```typescript
import { Router } from "express";
import { register, login } from "../controllers/auth.controller";
import { validateRegister } from "../validators/auth.validator";

const router = Router();

router.post("/register", validateRegister, register);
router.post("/login", login);

export default router;
```

## Montaje en app principal
```typescript
import authRoutes from "./routes/auth.routes";
import userRoutes from "./routes/user.routes";

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
```

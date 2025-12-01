# 🚀 API de BeybladePeru - Guía de Pruebas

Esta guía te muestra cómo probar la API REST **sin necesidad de un frontend**.

## 📋 Requisitos previos

1. **Configurar variables de entorno**:
   ```powershell
   cp .env.example .env
   ```
   
   Edita `.env` y configura:
   - `DATABASE_URL`: tu conexión a MySQL
   - `JWT_SECRET`: genera una clave secura (min 32 caracteres)
   - `BREVO_API_KEY`: crea una cuenta gratuita en [Brevo](https://www.brevo.com/) y obtén tu API key
   - `BREVO_SENDER_EMAIL`: tu email verificado en Brevo

2. **Ejecutar migraciones**:
   ```powershell
   npm run prisma:migrate
   ```

3. **Cargar datos de prueba** (opcional):
   ```powershell
   npm run prisma:seed
   ```

## 🏃 Iniciar servidor

```powershell
npm run dev
```

El servidor estará en: `http://localhost:3000`

## 🧪 Probar endpoints

### Opción 1: Usar cURL (PowerShell)

#### 1. Health Check
```powershell
curl http://localhost:3000/health
```

#### 2. Registrar usuario
```powershell
curl -X POST http://localhost:3000/api/auth/register `
  -H "Content-Type: application/json" `
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "nickname": "testuser",
    "firstName": "Juan",
    "lastName": "Perez"
  }'
```

**Respuesta esperada**:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": 5,
      "bleyderId": "BPR-000005",
      "email": "test@example.com",
      "nickname": "testuser",
      "emailVerified": false
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "message": "Usuario registrado. Por favor verifica tu email."
}
```

**📧 Importante**: Revisa tu email (el configurado en Brevo) para obtener el código de verificación de 6 dígitos.

#### 3. Verificar email
```powershell
curl -X POST http://localhost:3000/api/auth/verify-email `
  -H "Content-Type: application/json" `
  -d '{
    "userId": 5,
    "code": "123456"
  }'
```

#### 4. Login
```powershell
curl -X POST http://localhost:3000/api/auth/login `
  -H "Content-Type: application/json" `
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

**Guarda el token** de la respuesta para usarlo en endpoints protegidos.

#### 5. Obtener perfil (endpoint protegido)
```powershell
# Reemplaza <TOKEN> con el token JWT obtenido en login
curl http://localhost:3000/api/auth/me `
  -H "Authorization: Bearer <TOKEN>"
```

#### 6. Solicitar reseteo de contraseña
```powershell
curl -X POST http://localhost:3000/api/auth/request-password-reset `
  -H "Content-Type: application/json" `
  -d '{
    "email": "test@example.com"
  }'
```

#### 7. Resetear contraseña
```powershell
curl -X POST http://localhost:3000/api/auth/reset-password `
  -H "Content-Type: application/json" `
  -d '{
    "userId": 5,
    "code": "654321",
    "newPassword": "newpassword123"
  }'
```

---

### Opción 2: Usar Postman

1. **Importar colección** (próximamente habrá un archivo JSON para importar)
2. **Configurar variables**:
  - `baseUrl`: `http://localhost:3000`
   - `token`: (se actualizará automáticamente al hacer login)

---

### Opción 3: Usar VS Code REST Client

Instala la extensión [REST Client](https://marketplace.visualstudio.com/items?itemName=humao.rest-client) y crea un archivo `test.http`:

```http
### Health Check
GET http://localhost:3000/health

### Registrar usuario
POST http://localhost:3000/api/auth/register
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "password123",
  "nickname": "testuser",
  "firstName": "Juan",
  "lastName": "Perez"
}

### Login
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "password123"
}

### Verificar email
POST http://localhost:3000/api/auth/verify-email
Content-Type: application/json

{
  "userId": 5,
  "code": "123456"
}

### Obtener perfil (usa el token del login)
GET http://localhost:3000/api/auth/me
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 📧 Configurar Brevo (Email)

### Opción A: Cuenta real (recomendado)

1. Crea una cuenta gratuita en [Brevo](https://www.brevo.com/)
2. Ve a **SMTP & API** → **API Keys**
3. Crea una nueva API key
4. Agrega tu dominio y verifica el email sender en **Senders & IP**
5. Copia la API key a `.env`:
   ```env
   BREVO_API_KEY=xkeysib-tu-api-key-aqui
   BREVO_SENDER_EMAIL=noreply@tudominio.com
   ```

### Opción B: Modo desarrollo (sin emails reales)

Si no quieres configurar Brevo ahora, puedes **comentar temporalmente** el envío de emails en el controlador `auth.controller.ts`:

```typescript
// await sendVerificationCode(user.email, verificationToken.code);
console.log("Código de verificación:", verificationToken.code);
```

El código se imprimirá en la consola del servidor.

---

## 🔍 Ver base de datos

```powershell
npm run prisma:studio
```

Abre `http://localhost:5555` para ver y editar datos en la BD visualmente.

---

## 🧹 Limpiar base de datos

Si quieres resetear todo y empezar de cero:

```powershell
npm run prisma:migrate reset
```

---

## 🐛 Troubleshooting

### Error: "BREVO_API_KEY no está configurada"
- Asegúrate de tener `.env` creado (copia de `.env.example`)
- Verifica que `BREVO_API_KEY` tenga un valor válido

### Error: "Código inválido o expirado"
- Los códigos expiran en **15 minutos**
- Genera un nuevo código registrando otro usuario o solicitando password reset

### Error: "Email ya está registrado"
- Usa otro email o elimina el usuario de la BD con Prisma Studio

### Error: "Token inválido"
- Verifica que estés enviando el header: `Authorization: Bearer <TOKEN>`
- El token expira en **7 días** (configurable en `.env` con `JWT_EXPIRES_IN`)

---

## 📚 Próximos pasos

- [ ] Implementar endpoints de torneos, rankings, comentarios
- [ ] Agregar paginación a los listados
- [ ] Documentar con Swagger/OpenAPI
- [ ] Agregar tests de integración
- [ ] Crear colección de Postman exportable

---

## 🎯 Endpoints disponibles

| Método | Endpoint                         | Protegido | Descripción                           |
|--------|----------------------------------|-----------|---------------------------------------|
| GET    | `/health`                        | No        | Health check del servidor             |
| POST   | `/api/auth/register`             | No        | Registrar nuevo usuario               |
| POST   | `/api/auth/login`                | No        | Iniciar sesión                        |
| POST   | `/api/auth/verify-email`         | No        | Verificar email con código            |
| POST   | `/api/auth/request-password-reset` | No      | Solicitar código de reseteo           |
| POST   | `/api/auth/reset-password`       | No        | Resetear contraseña con código        |
| GET    | `/api/auth/me`                   | **Sí**    | Obtener perfil del usuario autenticado|

---

## 💡 Tips

- **Guarda los tokens JWT**: Los necesitarás para endpoints protegidos
- **Usa Prisma Studio**: Es la forma más fácil de ver y modificar datos
- **Revisa los logs**: El servidor imprime información útil en la consola
- **Códigos de verificación**: Se generan automáticamente de 6 dígitos y expiran en 15 min

---

¡Ahora puedes desarrollar y probar toda la API sin necesidad del frontend! 🎉

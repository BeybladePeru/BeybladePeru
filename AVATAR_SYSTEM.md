# 🖼️ Sistema de Carga de Avatares - Documentación Técnica

## 📋 Descripción General

Sistema completo de carga y gestión de fotos de perfil usando Cloudinary como servicio de almacenamiento en la nube.

## 🏗️ Arquitectura

### Backend

**Archivos creados/modificados:**

1. **`back/src/utils/cloudinary.util.ts`** (NUEVO)
   - Configuración de Cloudinary SDK
   - `uploadImage()`: Sube imagen base64 a Cloudinary con transformaciones
   - `deleteImage()`: Elimina imagen anterior de Cloudinary
   - `isValidBase64Image()`: Valida formato de imagen base64

2. **`back/src/controllers/user.controller.ts`** (NUEVO)
   - `updateAvatar()`: Endpoint para actualizar avatar (PUT `/api/user/avatar`)
   - `deleteAvatar()`: Endpoint para eliminar avatar (DELETE `/api/user/avatar`)
   - Manejo de errores y validaciones

3. **`back/src/routes/user.routes.ts`** (MODIFICADO)
   - Agregadas rutas protegidas con `requireAuth` middleware
   - PUT `/api/user/avatar` - Actualizar avatar
   - DELETE `/api/user/avatar` - Eliminar avatar

4. **`back/package.json`** (MODIFICADO)
   - Agregada dependencia: `cloudinary: ^2.5.1`

5. **`back/.env`** (MODIFICADO)
   - Variables para Cloudinary (vacías, pendiente de configurar)

### Frontend

**Archivos creados/modificados:**

1. **`front/src/components/profile/avatar-upload.tsx`** (MODIFICADO)
   - Componente reutilizable de carga de avatar
   - Integración con API de backend (llama a `updateAvatar()`)
   - Validaciones: tipo de archivo, tamaño máximo 5MB
   - Preview visual con loader
   - Hover effect con ícono de cámara

2. **`front/src/lib/user.ts`** (NUEVO)
   - `updateAvatar()`: Servicio para llamar a PUT `/api/user/avatar`
   - `deleteAvatar()`: Servicio para llamar a DELETE `/api/user/avatar`

3. **`front/src/app/dashboard/page.tsx`** (MODIFICADO)
   - Implementado `handleAvatarChange()` con recarga de perfil
   - Usa componente `AvatarUpload`

4. **`front/src/app/admin/profile/page.tsx`** (MODIFICADO)
   - Página de perfil de administrador
   - Implementado `handleAvatarChange()` con recarga de perfil
   - Avatar tamaño grande (lg)

5. **`front/src/components/admin/admin-sidebar.tsx`** (MODIFICADO)
   - Avatar clickeable que redirige a `/admin/profile`
   - Nueva opción "Mi Perfil" en menú de navegación

## 🔄 Flujo de Funcionamiento

### 1. Usuario selecciona imagen

```
Usuario hace hover en avatar → Aparece ícono de cámara → Click abre selector de archivos
```

### 2. Validaciones en Frontend

```javascript
✓ Tipo de archivo: image/* (png, jpg, jpeg, gif, webp)
✓ Tamaño máximo: 5MB
✓ Conversión a base64 para envío
```

### 3. Envío al Backend

```typescript
POST /api/user/avatar
Headers: Authorization: Bearer {token}
Body: {
  avatarBase64: "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
}
```

### 4. Procesamiento en Backend

```
1. Validar autenticación (JWT)
2. Validar formato base64
3. Eliminar avatar anterior de Cloudinary (si existe)
4. Subir nueva imagen a Cloudinary con transformaciones
5. Actualizar campo avatarUrl en base de datos
6. Retornar nueva URL
```

### 5. Transformaciones en Cloudinary

```javascript
- Resize: 500x500px (crop fill)
- Gravity: face (enfoque en cara)
- Quality: auto (optimización automática)
- Format: auto (WebP si es soportado)
```

### 6. Actualización en Frontend

```
1. Actualizar estado local inmediatamente (UX)
2. Recargar perfil completo desde servidor
3. Actualizar todos los componentes que muestran avatar
```

## 📁 Estructura en Cloudinary

```
beyblade-peru/
└── avatars/
    ├── {userId}_{timestamp}.jpg
    ├── {userId}_{timestamp}.png
    └── ...
```

## 🔐 Seguridad

### Backend
- ✅ Rutas protegidas con middleware `requireAuth`
- ✅ Validación de JWT en cada petición
- ✅ Validación de formato base64
- ✅ Usuario solo puede modificar su propio avatar
- ✅ Límite de tamaño (5MB)

### Cloudinary
- ✅ API Secret nunca se expone al frontend
- ✅ Todas las peticiones desde servidor
- ✅ URLs firmadas (signed URLs) disponibles si se requiere

### Frontend
- ✅ Token JWT en localStorage
- ✅ Header Authorization en todas las peticiones
- ✅ Validaciones antes de enviar al servidor

## 🔧 Variables de Entorno Requeridas

### Backend (`back/.env`)

```env
CLOUDINARY_CLOUD_NAME=tu-cloud-name
CLOUDINARY_API_KEY=123456789012345
CLOUDINARY_API_SECRET=abC1dEf2GhI3JkL4mNo5PqR6sTu7VwX
```

**Ver instrucciones completas en:** [CLOUDINARY_SETUP.md](./CLOUDINARY_SETUP.md)

## 📊 Base de Datos

### Tabla: User

```sql
avatarUrl VARCHAR(255) NULL -- URL de Cloudinary
```

**Ejemplo de URL guardada:**
```
https://res.cloudinary.com/beyblade-peru/image/upload/v1234567890/beyblade-peru/avatars/abc123.jpg
```

## 🚀 Características Implementadas

✅ Carga de avatar con preview
✅ Validaciones de tipo y tamaño
✅ Integración completa con Cloudinary
✅ Optimización automática de imágenes
✅ Eliminación de avatar anterior al actualizar
✅ Soporte para usuarios normales y administradores
✅ Componente reutilizable (`AvatarUpload`)
✅ 3 tamaños disponibles (sm, md, lg)
✅ Hover effect profesional
✅ Feedback visual (loader)
✅ Actualización en tiempo real

## 📝 Endpoints API

### PUT `/api/user/avatar`

Actualizar avatar del usuario autenticado.

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "avatarBase64": "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "avatarUrl": "https://res.cloudinary.com/.../avatar.jpg",
    "user": {
      "id": 1,
      "nickname": "usuario123",
      "avatarUrl": "https://res.cloudinary.com/.../avatar.jpg",
      ...
    }
  },
  "message": "Avatar actualizado correctamente"
}
```

**Response (400 Bad Request):**
```json
{
  "success": false,
  "error": "Formato de imagen inválido. Debe ser base64"
}
```

### DELETE `/api/user/avatar`

Eliminar avatar del usuario autenticado.

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Avatar eliminado correctamente"
}
```

## 🧪 Testing

### Prueba Manual

1. Login en la aplicación
2. Ir a "Mi Perfil" (usuario) o "/admin/profile" (admin)
3. Hover sobre el avatar
4. Click en el ícono de cámara
5. Seleccionar una imagen (max 5MB)
6. Esperar confirmación
7. Verificar que la imagen se actualizó

### Verificar en Cloudinary

1. Login en Cloudinary dashboard
2. Ir a Media Library
3. Buscar carpeta: `beyblade-peru/avatars`
4. Verificar que la imagen fue subida

### Verificar en Base de Datos

```sql
SELECT id, nickname, avatarUrl FROM User WHERE id = {userId};
```

## 🐛 Solución de Problemas

### Error: "Cloud name not found"
- Verifica las credenciales en `back/.env`
- Reinicia el servidor backend

### Error: "Invalid API credentials"
- Revisa API_KEY y API_SECRET
- Copia directamente desde Cloudinary dashboard

### Imagen no se actualiza
- Verifica la consola del navegador (F12)
- Revisa logs del backend
- Confirma que la imagen se subió a Cloudinary

### Error 401 Unauthorized
- Token JWT expirado o inválido
- Re-login y prueba nuevamente

## 📚 Dependencias

### Backend
```json
{
  "cloudinary": "^2.5.1"
}
```

### Frontend
- Sin dependencias adicionales (usa fetch/axios existente)

## 🔄 Próximas Mejoras (Opcional)

- [ ] Cropper de imágenes en frontend
- [ ] Soporte para múltiples imágenes por usuario
- [ ] Galería de avatares predefinidos
- [ ] Compresión adicional antes de subir
- [ ] Progress bar durante la carga
- [ ] Soporte para drag & drop
- [ ] Vista previa antes de confirmar
- [ ] Webhook de Cloudinary para notificaciones

## 📖 Referencias

- **Cloudinary Docs**: https://cloudinary.com/documentation/node_integration
- **Cloudinary Upload API**: https://cloudinary.com/documentation/image_upload_api_reference
- **Transformations**: https://cloudinary.com/documentation/image_transformations

---

**Estado:** ✅ Implementación completa y lista para producción (configurar credenciales de Cloudinary)

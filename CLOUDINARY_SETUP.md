# 📸 Configuración de Cloudinary para BeybladePeru

## ¿Qué es Cloudinary?

Cloudinary es un servicio de almacenamiento en la nube especializado en imágenes y videos. Ofrece:
- ✅ Almacenamiento gratuito hasta 25GB
- ✅ Optimización automática de imágenes
- ✅ Transformaciones (resize, crop, quality)
- ✅ CDN global para carga rápida
- ✅ URLs seguras (HTTPS)

## 🔧 Paso 1: Crear cuenta en Cloudinary

1. Ve a: https://cloudinary.com/users/register/free
2. Completa el formulario de registro:
   - Email
   - Contraseña
   - Nombre de tu "Cloud" (puede ser: `beyblade-peru` o el que prefieras)
3. Verifica tu email haciendo click en el enlace de confirmación

## 🔑 Paso 2: Obtener las credenciales

Una vez dentro del Dashboard de Cloudinary:

1. **Dashboard Principal**: Después de iniciar sesión, verás tu dashboard
2. **Busca la sección "Account Details"** o "Product Environment Credentials"
3. Encontrarás 3 valores importantes:

```
Cloud Name: tu-cloud-name
API Key: 123456789012345
API Secret: abcdefghijklmnopqrstuvwxyz123456
```

## 📝 Paso 3: Configurar las variables de entorno

Abre el archivo `back/.env` y completa las credenciales:

```env
# ============================================
# CLOUDINARY
# ============================================
CLOUDINARY_CLOUD_NAME=tu-cloud-name-aqui
CLOUDINARY_API_KEY=tu-api-key-aqui
CLOUDINARY_API_SECRET=tu-api-secret-aqui
```

**Ejemplo real:**
```env
CLOUDINARY_CLOUD_NAME=beyblade-peru
CLOUDINARY_API_KEY=123456789012345
CLOUDINARY_API_SECRET=abC1dEf2GhI3JkL4mNo5PqR6sTu7VwX
```

## 🔒 Paso 4: Seguridad

### ⚠️ MUY IMPORTANTE:

1. **NUNCA** compartas tu `API_SECRET` públicamente
2. **NUNCA** lo subas a GitHub (ya está en `.gitignore`)
3. El `API_SECRET` es como una contraseña - mantenlo seguro

### ✅ Verificar que está en .gitignore:

El archivo `back/.gitignore` debe contener:
```
.env
.env.local
.env.production
```

## 📦 Paso 5: Instalar dependencias

Ejecuta en la carpeta `back`:

```bash
npm install
```

Esto instalará `cloudinary` v2.5.1 que ya está en el `package.json`.

## 🚀 Paso 6: Probar la configuración

1. Inicia el servidor backend:
```bash
cd back
npm run dev
```

2. Inicia el servidor frontend:
```bash
cd front
npm run dev
```

3. Navega a tu perfil y prueba subir una foto de perfil

## 📊 Paso 7: Verificar que funciona

### En Cloudinary Dashboard:

1. Ve a **Media Library** (Biblioteca de medios)
2. Deberías ver una carpeta: `beyblade-peru/avatars/`
3. Ahí aparecerán las fotos de perfil subidas

### En la Base de Datos:

La URL se guarda en la tabla `User` campo `avatarUrl`:
```sql
SELECT nickname, avatarUrl FROM User;
```

Ejemplo de URL guardada:
```
https://res.cloudinary.com/beyblade-peru/image/upload/v1234567890/beyblade-peru/avatars/abc123def456.jpg
```

## 🎯 Características implementadas

### Optimizaciones automáticas:

1. **Resize**: Todas las fotos se redimensionan a 500x500px
2. **Crop**: Se enfoca en la cara automáticamente (`gravity: face`)
3. **Quality**: Optimización automática de calidad
4. **Format**: Conversión automática al mejor formato (WebP si el navegador lo soporta)

### Estructura en Cloudinary:

```
beyblade-peru/
└── avatars/
    ├── user1_avatar.jpg
    ├── user2_avatar.png
    └── user3_avatar.jpg
```

## 🛠️ Solución de problemas

### Error: "Cloud name not found"
- Verifica que `CLOUDINARY_CLOUD_NAME` esté correcto en `.env`
- Reinicia el servidor backend después de cambiar el `.env`

### Error: "Invalid API credentials"
- Revisa que `API_KEY` y `API_SECRET` estén correctos
- No deben tener espacios al inicio o final
- Copia directamente desde el dashboard de Cloudinary

### Error: "Imagen muy grande"
- El límite es 5MB por imagen
- La aplicación lo valida antes de enviar

### No se ve la imagen después de subirla:
- Verifica en Cloudinary Media Library que se subió
- Revisa la consola del backend para ver si hay errores
- Comprueba que el `avatarUrl` se guardó en la base de datos

## 📚 Referencias útiles

- **Documentación oficial**: https://cloudinary.com/documentation
- **Dashboard**: https://cloudinary.com/console
- **Límites del plan gratuito**: https://cloudinary.com/pricing

## 💡 Siguiente paso (Opcional)

Para producción, considera:
1. **Configurar dominios personalizados** (CNAME)
2. **Activar auto-backup** de tus imágenes
3. **Configurar webhooks** para notificaciones
4. **Implementar signed URLs** para mayor seguridad

---

## ✅ Checklist de configuración

- [ ] Cuenta de Cloudinary creada
- [ ] Email verificado
- [ ] Credenciales copiadas del dashboard
- [ ] Variables agregadas a `back/.env`
- [ ] `npm install` ejecutado en `back/`
- [ ] Servidor backend reiniciado
- [ ] Foto de perfil probada exitosamente
- [ ] Imagen visible en Cloudinary Media Library

**¡Listo!** 🎉 Ahora tu aplicación puede almacenar imágenes de perfil en Cloudinary.

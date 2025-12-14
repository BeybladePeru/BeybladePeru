# Panel de Administración - Beyblade Peru

## Estructura del Proyecto

La aplicación ahora está organizada en dos áreas principales:

### 📁 Estructura de Carpetas

```
front/src/
├── app/
│   ├── admin/                    # Área de administración
│   │   ├── layout.tsx           # Layout con sidebar (protegido)
│   │   ├── page.tsx             # Redirección a /events
│   │   ├── events/
│   │   │   └── page.tsx         # Gestión de eventos
│   │   └── users/
│   │       └── page.tsx         # Gestión de usuarios
│   ├── dashboard/               # Dashboard de usuario
│   ├── verify-email/            # Verificación de email
│   └── page.tsx                 # Home pública
│
├── components/
│   ├── admin/                   # Componentes de administración
│   │   └── admin-sidebar.tsx   # Sidebar del panel admin
│   ├── client/                  # Componentes del cliente (vacío por ahora)
│   ├── sections/                # Secciones compartidas
│   │   ├── header.tsx
│   │   ├── login-modal.tsx
│   │   └── forgot-password-modal.tsx
│   └── ui/                      # Componentes UI compartidos
│       └── user-dropdown.tsx
```

## 🔐 Control de Acceso

### Panel de Administración (`/admin`)

- **Protección**: Solo usuarios con rol `ADMIN` pueden acceder
- **Verificación**: El `layout.tsx` verifica el rol antes de mostrar el contenido
- **Redirección**: Usuarios sin permisos son redirigidos a `/`

### Flujo de Autenticación

1. Usuario hace login
2. Sistema verifica el token JWT
3. Si el rol es `ADMIN`, aparece "Panel de Admin" en el dropdown
4. Al acceder a `/admin/*`, el layout verifica permisos

## 🎨 Componentes del Panel Admin

### AdminSidebar

Sidebar fijo con:
- **Header**: Texto "Administrar" + perfil del usuario (avatar, nickname, rol)
- **Navegación**: Botones para Torneos y Usuarios
- **Footer**: Botón "Volver al sitio" y "Cerrar Sesión"

**Características**:
- Avatar circular con iniciales (reutiliza lógica de `UserDropdown`)
- Botones con estado activo (destacado en azul)
- Iconos de Lucide React

### Páginas Admin

#### `/admin/events` - Gestión de Eventos
- Buscador de eventos
- Botón "Crear Evento"
- Lista de eventos con cards
- Estados: UPCOMING, ONGOING, COMPLETED
- Gestión de solicitudes de inscripción
- Acciones: Ver Detalles, Editar, Resultados

#### `/admin/users` - Gestión de Usuarios
- Buscador de usuarios
- Filtros avanzados
- Estadísticas rápidas (Total, Verificados, Nuevos)
- Tabla de usuarios con:
  - Avatar y nombre
  - Email
  - Rol (badge coloreado)
  - Estado de verificación
  - Acciones: Ver, Editar

## 🚀 Cómo Acceder

### Desarrollo Local

```powershell
# Frontend
cd .\front\
npm run dev
```

### Acceso al Panel Admin

1. Iniciar sesión con una cuenta `ADMIN`
2. Click en el avatar (esquina superior derecha)
3. Click en "Panel de Admin" (solo visible para admins)
4. Serás redirigido a `/admin/events`

### Usuarios de Prueba

```typescript
// En seed.ts (backend)
Admin: admin@beybladeperu.com / admin123
Usuario: juan@example.com / user123
```

## 🎨 Diseño Visual

### Colores y Estilos

- **Fondo**: Gradiente negro → azul oscuro → negro
- **Sidebar**: `bg-slate-900` con bordes `border-blue-600/30`
- **Botón activo**: `bg-blue-600` con texto blanco
- **Hover**: `hover:bg-slate-800/50`
- **Avatar**: Gradiente `from-blue-500 to-blue-700`

### Componentes Reutilizados

- ✅ Avatar circular con iniciales
- ✅ Paleta de colores consistente
- ✅ Iconos de Lucide React
- ✅ Animaciones de transición suaves

## 📋 Próximas Funcionalidades

### Torneos
- [ ] Formulario de creación de torneos
- [ ] Sistema de brackets
- [ ] Gestión de participantes
- [ ] Carga de resultados
- [ ] Estadísticas del torneo

### Usuarios
- [ ] Edición de usuarios
- [ ] Cambio de roles
- [ ] Suspensión de cuentas
- [ ] Exportación de datos
- [ ] Logs de actividad

### Estadísticas
- [ ] Dashboard con métricas
- [ ] Gráficos de crecimiento
- [ ] Reportes exportables

## 🔧 Mantenimiento

### Añadir Nueva Sección

1. Crear archivo en `app/admin/[seccion]/page.tsx`
2. Añadir botón en `admin-sidebar.tsx`:
```tsx
<button
  onClick={() => navigateTo("/admin/nueva-seccion")}
  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
    isActive("/admin/nueva-seccion")
      ? "bg-blue-600 text-white"
      : "text-gray-300 hover:bg-slate-800/50 hover:text-white"
  }`}
>
  <Icon className="w-5 h-5" />
  <span className="font-medium">Nueva Sección</span>
</button>
```

### Código Profesional

- ✅ TypeScript estricto
- ✅ Comentarios JSDoc
- ✅ Componentes modulares
- ✅ Estados de carga y error
- ✅ Validaciones de seguridad
- ✅ Responsive design
- ✅ Accesibilidad básica

## 📚 Recursos

- [Next.js App Router](https://nextjs.org/docs/app)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Lucide Icons](https://lucide.dev/)
- [Prisma ORM](https://www.prisma.io/docs)

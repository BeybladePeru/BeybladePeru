# Guía de Pruebas - Sistema de Autenticación

## Servidores Iniciados

- **Backend**: http://localhost:3000
- **Frontend**: http://localhost:3001

## Flujo de Pruebas

### 1. Registro de Usuario

1. Abrir http://localhost:3001
2. Hacer clic en el botón de "Login" en el header
3. Cambiar a la pestaña "Registrarse"
4. Llenar el formulario:
   - Nombre: Juan
   - Apellido: Pérez
   - Nickname: juantest
   - Email: test@example.com
   - Contraseña: Test1234
5. Click en "Crear Cuenta"
6. El sistema debe:
   - Validar los campos
   - Crear el usuario en la BD
   - Enviar email con código de 6 dígitos (vía Brevo)
   - Redirigir a `/verify-email?userId=X`

### 2. Verificación de Email

1. Revisar el email en la bandeja de entrada
2. Copiar el código de 6 dígitos
3. Ingresar el código en la página de verificación
4. Click en "Verificar Email"
5. El sistema debe:
   - Validar el código
   - Marcar el email como verificado en BD
   - Enviar email de bienvenida
   - Redirigir al home

### 3. Login de Usuario

1. Abrir http://localhost:3001
2. Hacer clic en "Login"
3. Ingresar credenciales:
   - Email: test@example.com
   - Contraseña: Test1234
4. Click en "Iniciar Sesión"
5. El sistema debe:
   - Validar credenciales
   - Generar JWT token
   - Guardar token en localStorage
   - Redirigir al home

### 4. Reenvío de Código

1. En la página de verificación
2. Click en "Reenviar código"
3. El sistema debe:
   - Generar nuevo código
   - Enviar nuevo email
   - Mostrar mensaje de confirmación

## Validaciones Implementadas

### Formulario de Login
- Email: Formato válido requerido
- Contraseña: Mínimo 8 caracteres

### Formulario de Registro
- Email: Formato válido requerido
- Contraseña: Mínimo 8 caracteres, incluir letras y números
- Nickname: 3-20 caracteres, sin espacios, solo alfanuméricos y guiones
- Nombre/Apellido: Mínimo 2 caracteres, solo letras

## Endpoints Utilizados

- `POST /api/auth/register` - Registro de usuario
- `POST /api/auth/login` - Inicio de sesión
- `POST /api/auth/verify-email` - Verificación de email
- `POST /api/auth/resend-verification` - Reenvío de código

## Estados de Carga

- Modal muestra spinner durante operaciones
- Botones deshabilitados durante carga
- Mensajes de error/éxito visuales

## Credenciales de Prueba (Seed)

Si quieres probar con usuarios ya existentes:
- Admin: admin@beybladeperu.com / admin123
- User: juan@example.com / user123

## Notas Técnicas

- Los tokens JWT expiran en 7 días
- Los códigos de verificación expiran en 15 minutos
- El sistema usa Brevo para envío de emails
- Las contraseñas se hashean con bcrypt
- El frontend usa Axios con interceptores JWT

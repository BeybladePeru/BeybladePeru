# Frontend - BeybladePeru

Frontend de la plataforma BeybladePeru construido con Next.js 16, TypeScript y Tailwind CSS v4.

## 🛠️ Stack Tecnológico

- **Framework**: Next.js 16 (App Router)
- **Lenguaje**: TypeScript
- **Estilos**: Tailwind CSS v4
- **HTTP Client**: Axios

## 🚀 Instalación y Configuración

### 1. Instalar dependencias

```powershell
npm install
```

### 2. Configurar variables de entorno

Edita `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

### 3. Iniciar servidor de desarrollo

```powershell
npm run dev
```

El frontend estará en: `http://localhost:3001`

## 🎨 Tailwind CSS v4

Este proyecto usa **Tailwind CSS v4**, que tiene una arquitectura diferente a v3:

- ✅ NO necesitas `tailwind.config.js`
- ✅ La configuración va en `globals.css` con `@theme inline`
- ✅ NO ejecutes `tailwindcss init` (ese comando es de v3)

## 🔌 Conexión con el Backend

Archivos importantes:
- `src/lib/api.ts` - Cliente de Axios configurado
- `src/lib/auth.ts` - Funciones de autenticación

## 🧪 Probar la Conexión

1. Backend corriendo en `http://localhost:3000`
2. Visita `http://localhost:3001/test`

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

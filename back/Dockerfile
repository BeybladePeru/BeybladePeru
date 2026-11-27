# syntax=docker/dockerfile:1
# =============================================================================
# BeybladePeru - Backend (Node.js 20 + Express + Prisma)
# Contexto de build: back/      ->  docker build -t beybladeperu-backend back/
# La misma imagen sirve al Deployment (API) y al Job de migracion (prisma CLI).
# =============================================================================

# ---- Etapa 1: dependencias completas + Prisma Client -------------------------
FROM node:20-alpine AS deps
WORKDIR /app
# Prisma necesita OpenSSL para elegir el motor linux-musl-openssl-3.0.x
RUN apk add --no-cache openssl
COPY package.json package-lock.json ./
RUN npm ci
# El schema vive en database/prisma (no en la ruta por defecto de Prisma)
COPY database/prisma ./database/prisma
RUN npx prisma generate --schema=database/prisma/schema.prisma

# ---- Etapa 2: compilacion TypeScript ----------------------------------------
FROM deps AS build
COPY tsconfig.json ./
COPY database ./database
COPY src ./src
# "npm run build" = tsc + copia de src/templates a dist/src/templates
RUN npm run build

# ---- Etapa opcional: tests de integracion HTTP -------------------------------
# docker build --target test -t beybladeperu-backend-tests back/
# Reutiliza "deps" (trae tsx, devDependency). Los tests solo usan fetch y dotenv
# contra TEST_BASE_URL, asi que no necesitan src/ ni la BD.
# Va ANTES de "runner" para que un build sin --target siga dando la imagen de la API.
FROM deps AS test
ENV NODE_ENV=test \
    TEST_BASE_URL=http://backend:3000
COPY tests ./tests
USER node
CMD ["node_modules/.bin/tsx", "tests/run-tests.ts"]

# ---- Etapa 3: imagen final de ejecucion --------------------------------------
FROM node:20-alpine AS runner
# Commit con el que se construyo la imagen; /health lo expone (trazabilidad)
ARG APP_VERSION=local
ENV NODE_ENV=production \
    PORT=3000 \
    CHECKPOINT_DISABLE=1 \
    APP_VERSION=$APP_VERSION
WORKDIR /app
RUN apk add --no-cache openssl
COPY package.json package-lock.json ./
# Schema + migraciones: los usa "prisma migrate deploy" en el Job de migracion
COPY database/prisma ./database/prisma
# Solo dependencias de produccion (deja fuera tsx); prisma CLI esta en dependencies
RUN npm ci --omit=dev \
 && npx prisma generate --schema=database/prisma/schema.prisma \
 && npm cache clean --force
COPY --from=build /app/dist ./dist
# Usuario sin privilegios incluido en la imagen oficial (uid/gid 1000)
USER node
EXPOSE 3000
CMD ["node", "dist/src/index.js"]

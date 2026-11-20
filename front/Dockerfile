# syntax=docker/dockerfile:1
# =============================================================================
# BeybladePeru - Frontend (Next.js 16, salida standalone)
# Contexto de build: front/     ->  docker build -t beybladeperu-frontend front/
# Requiere `output: "standalone"` en next.config.ts.
# =============================================================================

# ---- Etapa 1: dependencias ---------------------------------------------------
FROM node:20-alpine AS deps
WORKDIR /app
RUN apk add --no-cache libc6-compat
COPY package.json package-lock.json ./
RUN npm ci

# ---- Etapa 2: build de Next.js -----------------------------------------------
FROM node:20-alpine AS build
WORKDIR /app
# NEXT_PUBLIC_* se incrusta en el bundle del navegador en tiempo de build.
# Con "/" axios llama a /api/... en el mismo origen y el Ingress lo enruta al
# backend, asi una sola imagen se promueve sin cambios entre dev, qa y prod.
ARG NEXT_PUBLIC_API_URL=/
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL \
    NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# ---- Etapa 3: imagen final de ejecucion --------------------------------------
FROM node:20-alpine AS runner
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
WORKDIR /app
# standalone trae server.js y solo los node_modules que la app usa de verdad
COPY --from=build --chown=node:node /app/public ./public
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
USER node
EXPOSE 3000
CMD ["node", "server.js"]

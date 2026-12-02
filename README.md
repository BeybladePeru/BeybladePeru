# BeybladePeru

Plataforma web de la comunidad BeybladePeru: torneos, ranking y facciones.

Este repositorio contiene el **código de la aplicación** y el **pipeline de CI**. El despliegue (GitOps) vive en [BeybladePeru-gitops](https://github.com/BeybladePeru/BeybladePeru-gitops).

## Estructura

| Carpeta | Contenido |
|---|---|
| `back/` | API en Node.js y TypeScript, con Prisma y MySQL |
| `front/` | Frontend en Next.js |
| `.github/workflows/ci.yml` | Pipeline de integración continua |

## Cómo llega un cambio a los ambientes

1. Se abre un pull request hacia `main`. La rama está protegida: exige una aprobación de un compañero, la de los code owners y los checks en verde.
2. El CI ejecuta el lint, las pruebas unitarias, el build y la verificación de las migraciones de Prisma.
3. Al mergear, el CI publica las imágenes en GHCR con el SHA del commit como tag (nunca `latest`) y abre un pull request en el repositorio GitOps para actualizar el ambiente de desarrollo.
4. Argo CD sincroniza el clúster desde Git. El CI no tiene credenciales del clúster.

La versión en ejecución se puede consultar en `/health` (campo `version`).

## Lanzamientos

Los tags `vX.Y.Z` etiquetan las imágenes ya publicadas de ese commit, sin reconstruirlas, y crean el release en GitHub.

# Jobs Programados (Cron Jobs)

Este directorio contiene todos los trabajos programados (scheduled tasks) de la aplicación.

## 📋 Jobs Activos

### 1. Faction Season Reset Job
- **Archivo**: `faction-season.job.ts`
- **Frecuencia**: Diario a las 00:00 (medianoche)
- **Timezone**: America/Lima
- **Descripción**: Verifica si han pasado 365 días desde el inicio de la temporada de facciones y ejecuta el reset automáticamente.
- **Funcionalidad**:
  - Verifica todas las facciones diariamente
  - Calcula días transcurridos desde `seasonStartDate`
  - Si alguna facción ≥ 365 días, resetea todas las facciones
  - Reinicia `accumulatedPoints` a 0
  - Actualiza `seasonStartDate` a la fecha actual

## 🏗️ Arquitectura

### Principios Aplicados
- **Single Responsibility**: Cada job tiene una única responsabilidad
- **Separation of Concerns**: Jobs separados de la lógica de negocio
- **Facade Pattern**: `index.ts` centraliza la gestión de todos los jobs
- **Error Resilience**: Los jobs capturan errores sin detener el servidor

### Estructura
```
jobs/
├── index.ts                    # Centralizador de jobs (Facade)
├── faction-season.job.ts       # Job de reset de temporadas
└── README.md                   # Esta documentación
```

## 🔧 Cómo Funciona

### Inicialización
Los jobs se inicializan automáticamente al arrancar el servidor:

```typescript
// src/index.ts
import { initializeJobs, stopAllJobs } from "./jobs";

app.listen(PORT, async () => {
  await initializeSystem();
  await initializeJobs(); // ← Inicializa todos los jobs
});
```

### Shutdown Graceful
Los jobs se detienen ordenadamente al cerrar el servidor:

```typescript
process.on("SIGTERM", () => {
  stopAllJobs(); // ← Detiene todos los jobs
  server.close();
});
```

## ➕ Agregar un Nuevo Job

### 1. Crear el archivo del job

```typescript
// src/jobs/mi-nuevo-job.job.ts
import cron from "node-cron";

async function ejecutarTarea() {
  try {
    console.log("🔄 [Mi Job] Ejecutando tarea...");
    // Lógica del job aquí
  } catch (error) {
    console.error("❌ [Mi Job] Error:", error);
  }
}

export function initMiNuevoJob() {
  const job = cron.schedule(
    "0 * * * *", // Cada hora
    async () => {
      await ejecutarTarea();
    },
    {
      scheduled: true,
      timezone: "America/Lima",
    }
  );

  console.log("✅ [Mi Job] Programado - Cada hora");
  return job;
}
```

### 2. Registrar en el centralizador

```typescript
// src/jobs/index.ts
import { initMiNuevoJob } from "./mi-nuevo-job.job";

export async function initializeJobs() {
  // ... jobs existentes
  
  const miJob = initMiNuevoJob();
  activeJobs.set("mi-nuevo-job", miJob);
}

// Agregar info del job
export const JOB_INFO = {
  // ... jobs existentes
  "mi-nuevo-job": {
    name: "Mi Nuevo Job",
    description: "Descripción del job",
    schedule: "0 * * * *",
    scheduleDescription: "Cada hora",
    timezone: "America/Lima",
  },
};
```

## 📅 Expresiones Cron

```
 ┌────────────── minuto (0 - 59)
 │ ┌──────────── hora (0 - 23)
 │ │ ┌────────── día del mes (1 - 31)
 │ │ │ ┌──────── mes (1 - 12)
 │ │ │ │ ┌────── día de la semana (0 - 6) (0 = Domingo)
 │ │ │ │ │
 * * * * *
```

### Ejemplos comunes:
- `"0 0 * * *"` - Diario a medianoche
- `"0 */6 * * *"` - Cada 6 horas
- `"0 9 * * 1"` - Lunes a las 9:00 AM
- `"*/30 * * * *"` - Cada 30 minutos
- `"0 0 1 * *"` - Primer día de cada mes a medianoche

## 🧪 Testing

### Verificación Manual
```typescript
// Para testing en desarrollo
import { manualSeasonCheck } from "./jobs/faction-season.job";

// Ejecutar manualmente
await manualSeasonCheck();
```

### Verificación Inicial
En desarrollo, el job ejecuta una verificación inicial al arrancar:

```typescript
if (process.env.NODE_ENV === "development") {
  checkAndResetSeasons(); // Verificación inmediata
}
```

## 📊 Logging

Cada job usa logging estructurado:

```
⏰ [Job Name] Mensaje de inicio
📊 [Job Name] Información de progreso
✅ [Job Name] Éxito
❌ [Job Name] Error
```

## 🔒 Consideraciones de Seguridad

1. **Solo lectura en jobs**: Los jobs solo deben leer configuración del entorno
2. **No exponer endpoints**: Los jobs se ejecutan internamente, no por HTTP
3. **Validar datos**: Siempre validar antes de ejecutar cambios
4. **Error handling**: Nunca dejar que un job detenga el servidor

## 🚀 Producción

### Variables de Entorno
```env
NODE_ENV=production
TZ=America/Lima  # Timezone del servidor
```

### Monitoreo
- Los logs de jobs aparecen en stdout
- Usar herramientas como PM2, Docker logs o CloudWatch para monitorear
- Configurar alertas para errores recurrentes

## 📚 Recursos

- [node-cron Documentation](https://www.npmjs.com/package/node-cron)
- [Cron Expression Generator](https://crontab.guru/)
- [Timezone Database](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones)

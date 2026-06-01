/**
 * rank-utils.ts
 *
 * Definición y resolución del sistema de rangos de la plataforma.
 * Los rangos son estáticos y se calculan en cliente a partir de los puntos
 * acumulados del usuario (accumulatedGlobalPoints + bonusPoints).
 *
 * Tabla de rangos vigente:
 *   Foseador             0 – 9
 *   Novato               10 – 29
 *   Aspirante            30 – 59
 *   Estrella en Ascenso  60 – 99
 *   Competidor Destacado 100 – 149
 *   Guerrero FPB         150 – 199
 *   Maestro Blader       200 – 249
 *   LA ÉLITE             250+
 */

export interface Rank {
  /** Nombre visible del rango. */
  name: string;
  /** Puntos mínimos para pertenecer al rango (inclusivo). */
  minPoints: number;
  /** Puntos máximos del rango (inclusivo). null indica sin techo. */
  maxPoints: number | null;
  /** Clases de color Tailwind para el texto del badge. */
  textColor: string;
  /** Clases de color Tailwind para el fondo del badge. */
  bgColor: string;
  /** Clases de color Tailwind para el borde del badge. */
  borderColor: string;
}

/**
 * Tabla ordenada de rangos, de menor a mayor.
 * Usar como fuente de verdad única; no duplicar en otros módulos.
 */
export const RANKS: readonly Rank[] = [
  {
    name: "Foseador",
    minPoints: 0,
    maxPoints: 9,
    textColor: "text-gray-400",
    bgColor: "bg-gray-500/10",
    borderColor: "border-gray-500/30",
  },
  {
    name: "Novato",
    minPoints: 10,
    maxPoints: 29,
    textColor: "text-green-400",
    bgColor: "bg-green-500/10",
    borderColor: "border-green-500/30",
  },
  {
    name: "Aspirante",
    minPoints: 30,
    maxPoints: 59,
    textColor: "text-cyan-400",
    bgColor: "bg-cyan-500/10",
    borderColor: "border-cyan-500/30",
  },
  {
    name: "Estrella en Ascenso",
    minPoints: 60,
    maxPoints: 99,
    textColor: "text-blue-400",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/30",
  },
  {
    name: "Competidor Destacado",
    minPoints: 100,
    maxPoints: 149,
    textColor: "text-violet-400",
    bgColor: "bg-violet-500/10",
    borderColor: "border-violet-500/30",
  },
  {
    name: "Guerrero FPB",
    minPoints: 150,
    maxPoints: 199,
    textColor: "text-orange-400",
    bgColor: "bg-orange-500/10",
    borderColor: "border-orange-500/30",
  },
  {
    name: "Maestro Blader",
    minPoints: 200,
    maxPoints: 249,
    textColor: "text-rose-400",
    bgColor: "bg-rose-500/10",
    borderColor: "border-rose-500/30",
  },
  {
    name: "LA ÉLITE",
    minPoints: 250,
    maxPoints: null,
    textColor: "text-yellow-300",
    bgColor: "bg-yellow-400/10",
    borderColor: "border-yellow-400/30",
  },
] as const;

/**
 * Resuelve el rango correspondiente a una cantidad de puntos.
 *
 * Recorre la tabla de mayor a menor para aprovechar que la comparación
 * del último rango (sin techo) siempre se cumple.
 *
 * @param points - Puntos totales del usuario. Valores negativos se tratan como 0.
 * @returns El objeto Rank que corresponde al puntaje recibido.
 */
export function getRankByPoints(points: number): Rank {
  const normalized = Math.max(0, points);

  for (let i = RANKS.length - 1; i >= 0; i--) {
    if (normalized >= RANKS[i].minPoints) {
      return RANKS[i];
    }
  }

  // Fallback defensivo; en la práctica nunca se alcanza (min 0 = Foseador).
  return RANKS[0];
}

/**
 * Calcula el progreso porcentual hacia el siguiente rango.
 *
 * @param points - Puntos totales del usuario.
 * @returns Objeto con el porcentaje [0-100], puntos actuales dentro del tramo,
 *          puntos necesarios para el tramo y el rango siguiente (o null si es el último).
 */
export function getRankProgress(points: number): {
  percent: number;
  current: number;
  required: number;
  nextRank: Rank | null;
} {
  const normalized = Math.max(0, points);
  const currentRank = getRankByPoints(normalized);
  const currentIndex = RANKS.findIndex((r) => r.name === currentRank.name);
  const nextRank = currentIndex < RANKS.length - 1 ? RANKS[currentIndex + 1] : null;

  if (!nextRank || currentRank.maxPoints === null) {
    return { percent: 100, current: normalized, required: 0, nextRank: null };
  }

  const tranchSize = nextRank.minPoints - currentRank.minPoints;
  const progress = normalized - currentRank.minPoints;

  return {
    percent: Math.min(100, Math.round((progress / tranchSize) * 100)),
    current: progress,
    required: tranchSize,
    nextRank,
  };
}

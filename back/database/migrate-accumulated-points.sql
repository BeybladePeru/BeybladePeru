-- ============================================
-- Script de migración de puntos acumulados
-- Transfiere puntos de EventResult a User.accumulatedGlobalPoints
-- ============================================

-- Actualizar accumulatedGlobalPoints para cada usuario basado en sus EventResult de eventos globales
UPDATE `User` u
SET u.accumulatedGlobalPoints = COALESCE((
  SELECT SUM(er.points)
  FROM `EventResult` er
  INNER JOIN `Event` e ON er.eventId = e.id
  WHERE er.userId = u.id
    AND e.customRankingId IS NULL  -- Solo eventos globales
), 0);

-- Verificación: mostrar usuarios con sus puntos actualizados
SELECT 
  id,
  bleyderId,
  nickname,
  accumulatedGlobalPoints,
  bonusPoints,
  (accumulatedGlobalPoints + bonusPoints) as totalPoints
FROM `User`
WHERE accumulatedGlobalPoints > 0 OR bonusPoints > 0
ORDER BY (accumulatedGlobalPoints + bonusPoints) DESC
LIMIT 20;

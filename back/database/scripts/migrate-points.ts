/**
 * Script de migración de puntos acumulados
 * Transfiere puntos de EventResult (eventos globales) a User.accumulatedGlobalPoints
 */

import { config } from 'dotenv';
import { resolve } from 'path';

// Cargar variables de entorno desde back/.env
config({ path: resolve(__dirname, '../../.env') });

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function migrateAccumulatedPoints() {
  console.log('🔄 Iniciando migración de puntos acumulados...\n');

  try {
    // Obtener todos los usuarios
    const users = await prisma.user.findMany({
      select: {
        id: true,
        bleyderId: true,
        nickname: true,
      },
    });

    console.log(`📊 Total de usuarios: ${users.length}\n`);

    let updatedCount = 0;

    // Para cada usuario, calcular sus puntos de eventos globales
    for (const user of users) {
      // Sumar puntos de eventos SIN customRankingId (eventos globales)
      const eventResults = await prisma.eventResult.findMany({
        where: {
          userId: user.id,
          event: {
            customRankingId: null, // Solo eventos globales
          },
        },
        select: {
          points: true,
        },
      });

      const totalPoints = eventResults.reduce((sum, result) => sum + result.points, 0);

      if (totalPoints > 0) {
        // Actualizar accumulatedGlobalPoints del usuario
        await prisma.user.update({
          where: { id: user.id },
          data: {
            accumulatedGlobalPoints: totalPoints,
          },
        });

        console.log(`✅ ${user.bleyderId} (${user.nickname}): ${totalPoints} puntos acumulados`);
        updatedCount++;
      }
    }

    console.log(`\n✨ Migración completada: ${updatedCount} usuarios actualizados\n`);

    // Mostrar top 10 del ranking global después de la migración
    const topUsers = await prisma.user.findMany({
      where: {
        OR: [
          { accumulatedGlobalPoints: { gt: 0 } },
          { bonusPoints: { gt: 0 } },
        ],
      },
      select: {
        bleyderId: true,
        nickname: true,
        accumulatedGlobalPoints: true,
        bonusPoints: true,
      },
      orderBy: [
        {
          accumulatedGlobalPoints: 'desc',
        },
        {
          bonusPoints: 'desc',
        },
      ],
      take: 10,
    });

    console.log('🏆 Top 10 Ranking Global (después de migración):\n');
    topUsers.forEach((user, index) => {
      const total = user.accumulatedGlobalPoints + user.bonusPoints;
      console.log(
        `${index + 1}. ${user.bleyderId} (${user.nickname}): ${total} pts (${user.accumulatedGlobalPoints} acumulados + ${user.bonusPoints} bonus)`
      );
    });

  } catch (error) {
    console.error('❌ Error durante la migración:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Ejecutar migración
migrateAccumulatedPoints()
  .then(() => {
    console.log('\n✅ Script finalizado exitosamente');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Script falló:', error);
    process.exit(1);
  });

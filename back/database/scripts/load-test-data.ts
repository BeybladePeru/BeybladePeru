/**
 * Script para cargar datos de prueba mediante raw SQL
 */

import { config } from 'dotenv';
import { resolve } from 'path';
import { readFileSync } from 'fs';

// Cargar variables de entorno
config({ path: resolve(__dirname, '../../.env') });

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function loadTestData() {
  console.log('📦 Cargando datos de prueba...\n');

  try {
    // Deshabilitar foreign key checks
    await prisma.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS=0');

    // Leer el archivo SQL
    const sqlFile = readFileSync(resolve(__dirname, '../seed-test-data.sql'), 'utf-8');
    
    // Dividir en statements individuales (separados por ;)
    const statements = sqlFile
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--') && !s.includes('FOREIGN_KEY_CHECKS'));

    console.log(`📝 Ejecutando ${statements.length} comandos SQL...\n`);

    // Ejecutar cada statement
    for (const statement of statements) {
      if (statement.includes('TRUNCATE') || statement.includes('INSERT') || statement.includes('UPDATE')) {
        await prisma.$executeRawUnsafe(statement);
      }
    }

    // Rehabilitar foreign key checks
    await prisma.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS=1');

    console.log('✅ Datos de prueba cargados exitosamente\n');

    // Mostrar resumen
    const userCount = await prisma.user.count();
    const eventCount = await prisma.event.count();
    const resultCount = await prisma.eventResult.count();
    
    console.log('📊 Resumen:');
    console.log(`   - ${userCount} usuarios`);
    console.log(`   - ${eventCount} eventos`);
    console.log(`   - ${resultCount} resultados de eventos`);

  } catch (error) {
    console.error('❌ Error cargando datos:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Ejecutar
loadTestData()
  .then(() => {
    console.log('\n✅ Script finalizado exitosamente');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Script falló:', error);
    process.exit(1);
  });

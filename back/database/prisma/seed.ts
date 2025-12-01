/**
 * Script de Seed para la base de datos
 * 
 * Crea datos iniciales para desarrollo y testing:
 * - Usuario admin
 * - Usuarios de ejemplo
 * - Torneos de ejemplo
 * - Inscripciones y resultados
 */

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Iniciando seed...\n");

  // Limpiar datos existentes (solo en desarrollo)
  console.log("🗑️  Limpiando datos existentes...");
  await prisma.comment.deleteMany();
  await prisma.tournamentResult.deleteMany();
  await prisma.tournamentRegistration.deleteMany();
  await prisma.news.deleteMany();
  await prisma.tournament.deleteMany();
  await prisma.user.deleteMany();

  // ============================================
  // USUARIOS
  // ============================================
  console.log("\n👤 Creando usuarios...");

  const adminPassword = await bcrypt.hash("admin123", 10);
  const userPassword = await bcrypt.hash("user123", 10);

  // Admin
  const admin = await prisma.user.create({
    data: {
      email: "admin@beybladeperu.com",
      password: adminPassword,
      nickname: "Admin",
      firstName: "Administrador",
      lastName: "Sistema",
      role: "ADMIN",
      bleyderId: "TEMP",
    },
  });

  // Actualizar con bleyderId correcto
  await prisma.user.update({
    where: { id: admin.id },
    data: { bleyderId: `BPR-${String(admin.id).padStart(6, "0")}` },
  });

  // Usuarios de ejemplo
  const user1 = await prisma.user.create({
    data: {
      email: "juan@example.com",
      password: userPassword,
      nickname: "JuanBlader",
      firstName: "Juan",
      lastName: "Pérez",
      bleyderId: "TEMP",
    },
  });
  await prisma.user.update({
    where: { id: user1.id },
    data: { bleyderId: `BPR-${String(user1.id).padStart(6, "0")}` },
  });

  const user2 = await prisma.user.create({
    data: {
      email: "maria@example.com",
      password: userPassword,
      nickname: "MariaStorm",
      firstName: "María",
      lastName: "González",
      bleyderId: "TEMP",
    },
  });
  await prisma.user.update({
    where: { id: user2.id },
    data: { bleyderId: `BPR-${String(user2.id).padStart(6, "0")}` },
  });

  const user3 = await prisma.user.create({
    data: {
      email: "carlos@example.com",
      password: userPassword,
      nickname: "CarlosX",
      firstName: "Carlos",
      lastName: "Rodríguez",
      bleyderId: "TEMP",
    },
  });
  await prisma.user.update({
    where: { id: user3.id },
    data: { bleyderId: `BPR-${String(user3.id).padStart(6, "0")}` },
  });

  console.log(`✅ Creados 4 usuarios (1 admin, 3 beybladers)`);

  // ============================================
  // TORNEOS
  // ============================================
  console.log("\n🏆 Creando torneos...");

  const tournament1 = await prisma.tournament.create({
    data: {
      name: "Torneo Navidad 2024",
      slug: "torneo-navidad-2024",
      description: "Torneo especial de fin de año con grandes premios",
      date: new Date("2024-12-20T15:00:00"),
      venue: "Centro Comercial Jockey Plaza",
      category: "X_STANDARD",
    },
  });

  const tournament2 = await prisma.tournament.create({
    data: {
      name: "Kids Championship",
      slug: "kids-championship",
      description: "Torneo exclusivo para categoría infantil",
      date: new Date("2025-01-15T14:00:00"),
      venue: "Parque de la Amistad",
      category: "KIDS",
    },
  });

  const tournament3 = await prisma.tournament.create({
    data: {
      name: "Open Lima 2025",
      slug: "open-lima-2025",
      description: "Torneo abierto para todas las categorías",
      date: new Date("2025-02-10T16:00:00"),
      venue: "Estadio San Marcos",
      category: "OPEN",
    },
  });

  console.log(`✅ Creados 3 torneos`);

  // ============================================
  // INSCRIPCIONES
  // ============================================
  console.log("\n📝 Creando inscripciones...");

  await prisma.tournamentRegistration.createMany({
    data: [
      { userId: user1.id, tournamentId: tournament1.id },
      { userId: user2.id, tournamentId: tournament1.id },
      { userId: user3.id, tournamentId: tournament1.id },
      { userId: user1.id, tournamentId: tournament2.id },
      { userId: user2.id, tournamentId: tournament2.id },
    ],
  });

  console.log(`✅ Creadas 5 inscripciones`);

  // ============================================
  // RESULTADOS (solo para tournament1 que ya pasó)
  // ============================================
  console.log("\n🥇 Registrando resultados del Torneo Navidad 2024...");

  await prisma.tournamentResult.createMany({
    data: [
      { userId: user2.id, tournamentId: tournament1.id, position: 1, points: 100 },
      { userId: user1.id, tournamentId: tournament1.id, position: 2, points: 80 },
      { userId: user3.id, tournamentId: tournament1.id, position: 3, points: 60 },
    ],
  });

  console.log(`✅ Registrados 3 resultados`);

  // ============================================
  // COMENTARIOS
  // ============================================
  console.log("\n💬 Creando comentarios en torneos...");

  const comment1 = await prisma.comment.create({
    data: {
      content: "¡Muy emocionado por este torneo! ¿Quién más va?",
      userId: user1.id,
      tournamentId: tournament2.id,
    },
  });

  await prisma.comment.create({
    data: {
      content: "Yo voy a participar, ¡nos vemos ahí!",
      userId: user2.id,
      tournamentId: tournament2.id,
      parentId: comment1.id, // Respuesta al comentario de user1
    },
  });

  await prisma.comment.create({
    data: {
      content: "¿Qué hora exacta empieza? Necesito planificar el viaje.",
      userId: user3.id,
      tournamentId: tournament2.id,
    },
  });

  console.log(`✅ Creados 3 comentarios (1 con respuesta)`);

  // ============================================
  // NOTICIAS
  // ============================================
  console.log("\n📰 Creando noticias...");

  await prisma.news.createMany({
    data: [
      {
        title: "¡Bienvenidos a BeybladePeru!",
        slug: "bienvenidos-beybladeperu",
        content:
          "Estamos muy emocionados de lanzar esta plataforma para la comunidad de beybladers en Perú...",
        authorId: admin.id,
        published: true,
      },
      {
        title: "Resultados Torneo Navidad 2024",
        slug: "resultados-torneo-navidad-2024",
        content: "¡Felicitaciones a todos los participantes! MariaStorm se llevó el primer lugar...",
        authorId: admin.id,
        published: true,
      },
    ],
  });

  console.log(`✅ Creadas 2 noticias`);

  // ============================================
  // RESUMEN
  // ============================================
  console.log("\n\n✨ Seed completado exitosamente!\n");
  console.log("📊 Resumen:");
  console.log("   - 4 usuarios (1 admin, 3 beybladers)");
  console.log("   - 3 torneos");
  console.log("   - 5 inscripciones");
  console.log("   - 3 resultados");
  console.log("   - 3 comentarios");
  console.log("   - 2 noticias");
  console.log("\n🔐 Credenciales de acceso:");
  console.log("   Admin: admin@beybladeperu.com / admin123");
  console.log("   User:  juan@example.com / user123\n");
}

main()
  .catch((e) => {
    console.error("❌ Error en seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

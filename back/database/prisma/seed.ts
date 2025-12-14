/**
 * Script de Seed para la base de datos
 * 
 * Crea datos iniciales para desarrollo y testing:
 * - Usuario admin
 * - Usuarios de ejemplo
 * - Eventos de ejemplo
 * - Inscripciones y resultados
 */

import { PrismaClient, Role, EventCategory, EventStatus, RegistrationStatus } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Iniciando seed...\n");

  // Limpiar datos existentes (solo en desarrollo)
  console.log("🗑️  Limpiando datos existentes...");
  await prisma.comment.deleteMany();
  await prisma.eventResult.deleteMany();
  await prisma.eventRegistration.deleteMany();
  await prisma.news.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();

  // ============================================
  // USUARIOS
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
      role: Role.ADMIN,
      bleyderId: "TEMP",
      emailVerified: true,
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
      emailVerified: true,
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
      emailVerified: true,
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
      emailVerified: false,
    },
  });
  await prisma.user.update({
    where: { id: user3.id },
    data: { bleyderId: `BPR-${String(user3.id).padStart(6, "0")}` },
  });

  console.log(`✅ Creados 4 usuarios (1 admin, 3 beybladers)`);

  // ============================================
  // EVENTOS
  // ============================================
  console.log("\n🎉 Creando eventos...");

  const event1 = await prisma.event.create({
    data: {
      name: "Campeonato Nacional X Beyblade 2025",
      slug: "campeonato-nacional-x-2025",
      description: "El campeonato más grande del año. Únete a la competencia y demuestra que eres el mejor blader del Perú.",
      date: new Date("2025-02-15T10:00:00"),
      location: "Parque de la Amistad, Surco, Lima",
      category: EventCategory.X_STANDARD,
      status: EventStatus.UPCOMING,
    },
  });

  const event2 = await prisma.event.create({
    data: {
      name: "Torneo Kids - Inicio de Temporada",
      slug: "torneo-kids-inicio-2025",
      description: "Torneo especial para los más pequeños. Categoría kids con reglas adaptadas para principiantes.",
      date: new Date("2025-01-20T14:00:00"),
      location: "Centro Comercial Jockey Plaza, Santiago de Surco",
      category: EventCategory.KIDS,
      status: EventStatus.UPCOMING,
    },
  });

  const event3 = await prisma.event.create({
    data: {
      name: "Liga No Meta - Enero 2025",
      slug: "liga-no-meta-enero-2025",
      description: "Competencia sin beys meta. Solo se permiten combinaciones creativas.",
      date: new Date("2025-01-10T11:00:00"),
      location: "Parque Kennedy, Miraflores",
      category: EventCategory.NO_META,
      status: EventStatus.ONGOING,
    },
  });

  const event4 = await prisma.event.create({
    data: {
      name: "Batalla Abierta - Navidad 2024",
      slug: "batalla-abierta-navidad-2024",
      description: "Torneo navideño abierto a todos. Sin restricciones de beys.",
      date: new Date("2024-12-25T16:00:00"),
      location: "Plaza San Miguel, Lima",
      category: EventCategory.OPEN,
      status: EventStatus.COMPLETED,
    },
  });

  console.log(`✅ Creados 4 eventos`);

  // ============================================
  // INSCRIPCIONES
  // ============================================
  console.log("\n📝 Creando inscripciones...");

  await prisma.eventRegistration.createMany({
    data: [
      { userId: user1.id, eventId: event1.id, status: RegistrationStatus.APPROVED },
      { userId: user2.id, eventId: event1.id, status: RegistrationStatus.APPROVED },
      { userId: user3.id, eventId: event1.id, status: RegistrationStatus.PENDING },
      { userId: user1.id, eventId: event2.id, status: RegistrationStatus.APPROVED },
      { userId: user3.id, eventId: event2.id, status: RegistrationStatus.PENDING },
      { userId: user1.id, eventId: event3.id, status: RegistrationStatus.APPROVED },
      { userId: user2.id, eventId: event3.id, status: RegistrationStatus.REJECTED },
      { userId: user1.id, eventId: event4.id, status: RegistrationStatus.APPROVED },
      { userId: user2.id, eventId: event4.id, status: RegistrationStatus.APPROVED },
      { userId: user3.id, eventId: event4.id, status: RegistrationStatus.APPROVED },
    ],
  });

  console.log(`✅ Creadas 10 inscripciones`);

  // ============================================
  // RESULTADOS (solo para evento finalizado)
  // ============================================
  console.log("\n🥇 Registrando resultados del evento finalizado...");

  await prisma.eventResult.createMany({
    data: [
      { userId: user1.id, eventId: event4.id, position: 1, points: 100 },
      { userId: user2.id, eventId: event4.id, position: 2, points: 80 },
      { userId: user3.id, eventId: event4.id, position: 3, points: 60 },
    ],
  });

  console.log(`✅ Registrados 3 resultados`);

  // ============================================
  // COMENTARIOS
  // ============================================
  console.log("\n💬 Creando comentarios en eventos...");

  const comment1 = await prisma.comment.create({
    data: {
      content: "¡Muy emocionado por este evento! ¿Quién más va?",
      userId: user1.id,
      eventId: event1.id,
    },
  });

  await prisma.comment.create({
    data: {
      content: "Yo voy a participar, ¡nos vemos ahí!",
      userId: user2.id,
      eventId: event1.id,
      parentId: comment1.id, // Respuesta al comentario de user1
    },
  });

  await prisma.comment.create({
    data: {
      content: "¿Qué hora exacta empieza? Necesito planificar el viaje.",
      userId: user3.id,
      eventId: event1.id,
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
        title: "Resultados Batalla Abierta Navidad 2024",
        slug: "resultados-batalla-navidad-2024",
        content: "¡Felicitaciones a todos los participantes! JuanBlader se llevó el primer lugar...",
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

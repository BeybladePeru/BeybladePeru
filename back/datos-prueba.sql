-- =====================================================
-- DATOS DE PRUEBA - BeybladePeru
-- Ejecutar en orden para evitar errores de foreign keys
-- =====================================================

-- =====================================================
-- 1. USUARIOS (User)
-- Password de todos: "password123" (hasheado con bcrypt)
-- =====================================================
INSERT INTO `User` (`bleyderId`, `email`, `password`, `nickname`, `firstName`, `lastName`, `avatarUrl`, `role`, `emailVerified`, `bonusPoints`, `createdAt`, `updatedAt`) VALUES
-- Admin
('BPR-000001', 'admin@beybladeperu.com', '$2b$10$rG8K3xFzXQZYQZ8Y8Y8Y8O9YQZ8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8', 'AdminPeru', 'Carlos', 'Administrador', NULL, 'ADMIN', 1, 0, NOW(), NOW()),

-- Usuarios normales (Beybladers) - Bleyder IDs desde BPR-000020
('BPR-000020', 'mateo.silva@gmail.com', '$2b$10$rG8K3xFzXQZYQZ8Y8Y8Y8O9YQZ8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8', 'MeteorStrike', 'Mateo', 'Silva', NULL, 'BEYBLADER', 1, 50, NOW(), NOW()),
('BPR-000021', 'lucia.martinez@gmail.com', '$2b$10$rG8K3xFzXQZYQZ8Y8Y8Y8O9YQZ8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8', 'PhoenixBurst', 'Lucía', 'Martínez', NULL, 'BEYBLADER', 1, 0, NOW(), NOW()),
('BPR-000022', 'diego.lopez@gmail.com', '$2b$10$rG8K3xFzXQZYQZ8Y8Y8Y8O9YQZ8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8', 'DragonForce', 'Diego', 'López', NULL, 'BEYBLADER', 1, 25, NOW(), NOW()),
('BPR-000023', 'sofia.torres@gmail.com', '$2b$10$rG8K3xFzXQZYQZ8Y8Y8Y8O9YQZ8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8', 'StardustKnight', 'Sofía', 'Torres', NULL, 'BEYBLADER', 1, 0, NOW(), NOW()),
('BPR-000024', 'andres.garcia@gmail.com', '$2b$10$rG8K3xFzXQZYQZ8Y8Y8Y8O9YQZ8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8', 'ThunderBlade', 'Andrés', 'García', NULL, 'BEYBLADER', 1, 0, NOW(), NOW()),
('BPR-000025', 'valeria.rojas@gmail.com', '$2b$10$rG8K3xFzXQZYQZ8Y8Y8Y8O9YQZ8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8', 'CrystalSpinner', 'Valeria', 'Rojas', NULL, 'BEYBLADER', 1, 10, NOW(), NOW()),
('BPR-000026', 'pablo.fernandez@gmail.com', '$2b$10$rG8K3xFzXQZYQZ8Y8Y8Y8O9YQZ8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8', 'InfernoLion', 'Pablo', 'Fernández', NULL, 'BEYBLADER', 1, 0, NOW(), NOW()),
('BPR-000027', 'camila.vargas@gmail.com', '$2b$10$rG8K3xFzXQZYQZ8Y8Y8Y8O9YQZ8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8', 'MoonlightFalcon', 'Camila', 'Vargas', NULL, 'BEYBLADER', 1, 0, NOW(), NOW()),
('BPR-000028', 'sebastian.ruiz@gmail.com', '$2b$10$rG8K3xFzXQZYQZ8Y8Y8Y8O9YQZ8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8', 'VortexKing', 'Sebastián', 'Ruiz', NULL, 'BEYBLADER', 1, 15, NOW(), NOW()),
('BPR-000029', 'isabella.castro@gmail.com', '$2b$10$rG8K3xFzXQZYQZ8Y8Y8Y8O9YQZ8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8', 'EclipseRider', 'Isabella', 'Castro', NULL, 'BEYBLADER', 1, 0, NOW(), NOW()),
('BPR-000030', 'miguel.sanchez@gmail.com', '$2b$10$rG8K3xFzXQZYQZ8Y8Y8Y8O9YQZ8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8', 'FrostWolf', 'Miguel', 'Sánchez', NULL, 'BEYBLADER', 1, 0, NOW(), NOW()),
('BPR-000031', 'martina.flores@gmail.com', '$2b$10$rG8K3xFzXQZYQZ8Y8Y8Y8O9YQZ8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8', 'BlazePhoenix', 'Martina', 'Flores', NULL, 'BEYBLADER', 1, 5, NOW(), NOW()),
('BPR-000032', 'lucas.morales@gmail.com', '$2b$10$rG8K3xFzXQZYQZ8Y8Y8Y8O9YQZ8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8', 'ShadowNinja', 'Lucas', 'Morales', NULL, 'BEYBLADER', 1, 0, NOW(), NOW()),
('BPR-000033', 'valentina.diaz@gmail.com', '$2b$10$rG8K3xFzXQZYQZ8Y8Y8Y8O9YQZ8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8Y8', 'CosmicQueen', 'Valentina', 'Díaz', NULL, 'BEYBLADER', 1, 0, NOW(), NOW());

-- =====================================================
-- 2. EVENTOS (Event)
-- =====================================================
INSERT INTO `Event` (`name`, `slug`, `description`, `date`, `location`, `category`, `imageUrl`, `status`, `createdAt`, `updatedAt`) VALUES
-- Eventos completados
('Torneo X Standard Lima 2024', 'torneo-x-standard-lima-2024', 'Gran torneo de Beyblade X en formato Standard. ¡Los mejores bladers de Lima compitiendo por el título!', '2024-11-15 14:00:00', 'Centro Comercial Jockey Plaza, Lima', 'X_STANDARD', NULL, 'COMPLETED', '2024-11-01 10:00:00', NOW()),
('Copa No Meta Diciembre', 'copa-no-meta-diciembre', 'Torneo especial donde NO se permiten combos del meta actual. ¡Creatividad al máximo!', '2024-12-08 15:00:00', 'Parque Kennedy, Miraflores', 'NO_META', NULL, 'COMPLETED', '2024-11-20 10:00:00', NOW()),
('Kids Championship 2024', 'kids-championship-2024', 'Campeonato especial para niños menores de 12 años. ¡Diversión garantizada!', '2024-11-30 10:00:00', 'Colegio San Agustín, San Isidro', 'KIDS', NULL, 'COMPLETED', '2024-11-15 10:00:00', NOW()),

-- Evento en curso
('Beyblade Open Lima 2024', 'beyblade-open-lima-2024', 'Torneo abierto para todos los niveles. ¡Inscripciones abiertas!', '2024-12-20 16:00:00', 'Mall Aventura Plaza, Santa Anita', 'OPEN', NULL, 'ONGOING', '2024-12-01 10:00:00', NOW()),

-- Eventos próximos
('Año Nuevo Blast Tournament', 'ano-nuevo-blast-tournament', 'Gran torneo de fin de año. ¡Empieza el 2025 con victoria!', '2025-01-05 14:00:00', 'Real Plaza Salaverry, Jesús María', 'X_STANDARD', NULL, 'UPCOMING', NOW(), NOW()),
('Kids Summer Challenge', 'kids-summer-challenge', 'Torneo de verano para los más pequeños. ¡Vacaciones con Beyblade!', '2025-01-15 11:00:00', 'Parque de la Reserva, Lima', 'KIDS', NULL, 'UPCOMING', NOW(), NOW());

-- =====================================================
-- 3. INSCRIPCIONES A EVENTOS (EventRegistration)
-- =====================================================
INSERT INTO `EventRegistration` (`userId`, `eventId`, `status`, `createdAt`, `updatedAt`) VALUES
-- Torneo X Standard Lima (evento 1) - COMPLETED
(2, 1, 'APPROVED', '2024-11-02 10:00:00', '2024-11-02 10:00:00'),
(3, 1, 'APPROVED', '2024-11-02 11:00:00', '2024-11-02 11:00:00'),
(4, 1, 'APPROVED', '2024-11-03 09:00:00', '2024-11-03 09:00:00'),
(5, 1, 'APPROVED', '2024-11-03 14:00:00', '2024-11-03 14:00:00'),
(6, 1, 'APPROVED', '2024-11-04 10:00:00', '2024-11-04 10:00:00'),
(7, 1, 'APPROVED', '2024-11-05 16:00:00', '2024-11-05 16:00:00'),
(8, 1, 'APPROVED', '2024-11-06 12:00:00', '2024-11-06 12:00:00'),
(9, 1, 'APPROVED', '2024-11-07 10:00:00', '2024-11-07 10:00:00'),

-- Copa No Meta Diciembre (evento 2) - COMPLETED
(2, 2, 'APPROVED', '2024-11-21 10:00:00', '2024-11-21 10:00:00'),
(4, 2, 'APPROVED', '2024-11-22 11:00:00', '2024-11-22 11:00:00'),
(6, 2, 'APPROVED', '2024-11-23 09:00:00', '2024-11-23 09:00:00'),
(8, 2, 'APPROVED', '2024-11-24 14:00:00', '2024-11-24 14:00:00'),
(10, 2, 'APPROVED', '2024-11-25 10:00:00', '2024-11-25 10:00:00'),
(12, 2, 'APPROVED', '2024-11-26 16:00:00', '2024-11-26 16:00:00'),

-- Kids Championship (evento 3) - COMPLETED
(11, 3, 'APPROVED', '2024-11-16 10:00:00', '2024-11-16 10:00:00'),
(13, 3, 'APPROVED', '2024-11-17 11:00:00', '2024-11-17 11:00:00'),
(15, 3, 'APPROVED', '2024-11-18 09:00:00', '2024-11-18 09:00:00'),
(14, 3, 'APPROVED', '2024-11-19 14:00:00', '2024-11-19 14:00:00'),

-- Beyblade Open (evento 4) - ONGOING
(3, 4, 'APPROVED', '2024-12-02 10:00:00', '2024-12-02 10:00:00'),
(5, 4, 'APPROVED', '2024-12-03 11:00:00', '2024-12-03 11:00:00'),
(7, 4, 'APPROVED', '2024-12-04 09:00:00', '2024-12-04 09:00:00'),
(9, 4, 'APPROVED', '2024-12-05 14:00:00', '2024-12-05 14:00:00'),
(11, 4, 'PENDING', '2024-12-06 10:00:00', '2024-12-06 10:00:00'),
(13, 4, 'PENDING', '2024-12-07 16:00:00', '2024-12-07 16:00:00'),

-- Año Nuevo Blast (evento 5) - UPCOMING
(2, 5, 'APPROVED', NOW(), NOW()),
(4, 5, 'APPROVED', NOW(), NOW()),
(6, 5, 'PENDING', NOW(), NOW()),
(8, 5, 'PENDING', NOW(), NOW());

-- =====================================================
-- 4. RESULTADOS DE EVENTOS (EventResult)
-- Puntos: 1er lugar=100, 2do=75, 3ro=50, 4to=35, 5to=25, 6to=15, 7mo=10, 8vo=5
-- =====================================================
INSERT INTO `EventResult` (`userId`, `eventId`, `position`, `points`, `createdAt`) VALUES
-- Torneo X Standard Lima (evento 1)
(2, 1, 1, 100, '2024-11-15 18:00:00'),  -- MeteorStrike
(4, 1, 2, 75, '2024-11-15 18:00:00'),   -- DragonForce
(3, 1, 3, 50, '2024-11-15 18:00:00'),   -- PhoenixBurst
(6, 1, 4, 35, '2024-11-15 18:00:00'),   -- ThunderBlade
(5, 1, 5, 25, '2024-11-15 18:00:00'),   -- StardustKnight
(7, 1, 6, 15, '2024-11-15 18:00:00'),   -- CrystalSpinner
(8, 1, 7, 10, '2024-11-15 18:00:00'),   -- InfernoLion
(9, 1, 8, 5, '2024-11-15 18:00:00'),    -- MoonlightFalcon

-- Copa No Meta Diciembre (evento 2)
(6, 2, 1, 100, '2024-12-08 19:00:00'),  -- ThunderBlade
(2, 2, 2, 75, '2024-12-08 19:00:00'),   -- MeteorStrike
(10, 2, 3, 50, '2024-12-08 19:00:00'),  -- VortexKing
(4, 2, 4, 35, '2024-12-08 19:00:00'),   -- DragonForce
(12, 2, 5, 25, '2024-12-08 19:00:00'),  -- FrostWolf
(8, 2, 6, 15, '2024-12-08 19:00:00'),   -- InfernoLion

-- Kids Championship (evento 3)
(11, 3, 1, 100, '2024-11-30 14:00:00'), -- EclipseRider
(13, 3, 2, 75, '2024-11-30 14:00:00'),  -- BlazePhoenix
(15, 3, 3, 50, '2024-11-30 14:00:00'),  -- CosmicQueen
(14, 3, 4, 35, '2024-11-30 14:00:00');  -- ShadowNinja

-- =====================================================
-- 5. COMENTARIOS EN EVENTOS (Comment)
-- =====================================================
INSERT INTO `Comment` (`content`, `userId`, `eventId`, `parentId`, `createdAt`, `updatedAt`) VALUES
-- Comentarios en Torneo X Standard Lima
('¡Increíble torneo! La final estuvo muy reñida ', 3, 1, NULL, '2024-11-15 19:00:00', '2024-11-15 19:00:00'),
('Gracias a todos por participar. ¡Nos vemos en el próximo!', 2, 1, 1, '2024-11-15 19:30:00', '2024-11-15 19:30:00'),
('El combo de MeteorStrike fue brutal ', 4, 1, NULL, '2024-11-15 20:00:00', '2024-11-15 20:00:00'),
('Me encantó la organización del evento', 5, 1, NULL, '2024-11-16 10:00:00', '2024-11-16 10:00:00'),

-- Comentarios en Copa No Meta
('¡Por fin un torneo sin meta! ', 6, 2, NULL, '2024-12-08 20:00:00', '2024-12-08 20:00:00'),
('Los combos fueron muy creativos', 2, 2, NULL, '2024-12-08 20:30:00', '2024-12-08 20:30:00'),
('¿Cuándo es el próximo No Meta?', 10, 2, NULL, '2024-12-09 10:00:00', '2024-12-09 10:00:00'),

-- Comentarios en Kids Championship
('Mi hijo se divirtió mucho ', 13, 3, NULL, '2024-11-30 15:00:00', '2024-11-30 15:00:00'),
('Excelente ambiente para los niños', 11, 3, NULL, '2024-11-30 16:00:00', '2024-11-30 16:00:00'),

-- Comentarios en Beyblade Open (evento en curso)
('¿A qué hora empiezan las eliminatorias?', 3, 4, NULL, NOW(), NOW()),
('¡Nos vemos allá! ', 5, 4, NULL, NOW(), NOW());

-- =====================================================
-- 6. NOTICIAS (News)
-- =====================================================
INSERT INTO `News` (`title`, `slug`, `content`, `coverUrl`, `authorId`, `published`, `createdAt`, `updatedAt`) VALUES
('Anuncio del Campeonato Nacional 2025', 'anuncio-campeonato-nacional-2025', 
'¡Prepárense bladers! El Campeonato Nacional de Beyblade 2025 ya tiene fecha confirmada. Será el evento más grande del año con premios increíbles y la participación de los mejores jugadores del país.\n\nFecha: 15 de Febrero 2025\nLugar: Centro de Convenciones de Lima\nCategorías: X Standard, No Meta, Kids\n\n¡Las inscripciones abren el 2 de Enero!', 
NULL, 1, 1, '2024-12-01 10:00:00', NOW()),

('Nuevas Reglas para Torneos 2025', 'nuevas-reglas-torneos-2025',
'Se han actualizado las reglas oficiales para los torneos de Beyblade Peru. Los cambios incluyen:\n\n1. Límite de tiempo por batalla: 3 minutos\n2. Sistema de puntos actualizado\n3. Lista de combos prohibidos actualizada\n\nPueden revisar el reglamento completo en nuestra página oficial.',
NULL, 1, 1, '2024-11-25 14:00:00', NOW()),

('Entrevista con MeteorStrike - Campeón de Lima', 'entrevista-meteorstrike-campeon',
'Conversamos con MeteorStrike, el actual campeón del Torneo X Standard Lima 2024. Nos cuenta sobre su estrategia, sus combos favoritos y sus planes para el 2025.\n\n"La clave está en conocer bien tu beyblade y adaptarte a cada rival" - MeteorStrike',
NULL, 1, 1, '2024-11-20 16:00:00', NOW()),

('Guía para Principiantes en Beyblade X', 'guia-principiantes-beyblade-x',
'¿Eres nuevo en Beyblade X? Esta guía te ayudará a empezar:\n\n1. Elige tu primer Beyblade\n2. Aprende los tipos: Attack, Defense, Stamina, Balance\n3. Practica tu lanzamiento\n4. Conoce las reglas básicas\n5. ¡Únete a la comunidad!\n\nPróximamente publicaremos guías más avanzadas.',
NULL, 1, 0, NOW(), NOW());

-- =====================================================
-- 7. RANKINGS PERSONALIZADOS (CustomRanking)
-- =====================================================
INSERT INTO `CustomRanking` (`name`, `slug`, `description`, `isPublished`, `createdAt`, `updatedAt`) VALUES
('Ranking Mensual Noviembre 2024', 'ranking-noviembre-2024', 'Clasificación oficial del mes de Noviembre 2024. Incluye puntos de todos los torneos del mes.', 1, '2024-11-01 10:00:00', NOW()),
('Top Bladers Lima 2024', 'top-bladers-lima-2024', 'Los mejores jugadores de Lima durante todo el 2024. Ranking acumulativo anual.', 1, '2024-12-01 10:00:00', NOW()),
('Estrellas Emergentes', 'estrellas-emergentes', 'Ranking especial de jugadores nuevos con gran potencial. Criterios especiales de evaluación.', 1, '2024-12-10 10:00:00', NOW());

-- =====================================================
-- 8. PARTICIPANTES EN RANKINGS PERSONALIZADOS (RankingParticipant)
-- =====================================================
INSERT INTO `RankingParticipant` (`rankingId`, `userId`, `points`, `createdAt`, `updatedAt`) VALUES
-- Ranking Mensual Noviembre (ranking 1)
(1, 2, 180, '2024-11-01 10:00:00', NOW()),  -- MeteorStrike
(1, 4, 140, '2024-11-01 10:00:00', NOW()),  -- DragonForce
(1, 3, 120, '2024-11-01 10:00:00', NOW()),  -- PhoenixBurst
(1, 6, 95, '2024-11-01 10:00:00', NOW()),   -- ThunderBlade
(1, 11, 90, '2024-11-01 10:00:00', NOW()),  -- EclipseRider
(1, 5, 75, '2024-11-01 10:00:00', NOW()),   -- StardustKnight
(1, 13, 70, '2024-11-01 10:00:00', NOW()),  -- BlazePhoenix
(1, 7, 55, '2024-11-01 10:00:00', NOW()),   -- CrystalSpinner
(1, 15, 50, '2024-11-01 10:00:00', NOW()),  -- CosmicQueen
(1, 10, 45, '2024-11-01 10:00:00', NOW()),  -- VortexKing

-- Top Bladers Lima 2024 (ranking 2)
(2, 2, 250, '2024-12-01 10:00:00', NOW()),  -- MeteorStrike
(2, 6, 220, '2024-12-01 10:00:00', NOW()),  -- ThunderBlade
(2, 4, 200, '2024-12-01 10:00:00', NOW()),  -- DragonForce
(2, 3, 180, '2024-12-01 10:00:00', NOW()),  -- PhoenixBurst
(2, 11, 165, '2024-12-01 10:00:00', NOW()),  -- EclipseRider
(2, 10, 150, '2024-12-01 10:00:00', NOW()),  -- VortexKing
(2, 13, 135, '2024-12-01 10:00:00', NOW()),  -- BlazePhoenix
(2, 12, 120, '2024-12-01 10:00:00', NOW()),  -- FrostWolf

-- Estrellas Emergentes (ranking 3)
(3, 13, 85, '2024-12-10 10:00:00', NOW()),  -- BlazePhoenix
(3, 15, 80, '2024-12-10 10:00:00', NOW()),  -- CosmicQueen
(3, 14, 70, '2024-12-10 10:00:00', NOW()),  -- ShadowNinja
(3, 10, 65, '2024-12-10 10:00:00', NOW()),  -- VortexKing
(3, 12, 55, '2024-12-10 10:00:00', NOW());  -- FrostWolf

-- =====================================================
-- RESUMEN DE DATOS INSERTADOS
-- =====================================================
-- ✅ 15 Usuarios (1 Admin + 14 Beybladers)
-- ✅ 6 Eventos (3 completados, 1 en curso, 2 próximos)
-- ✅ 28 Inscripciones a eventos
-- ✅ 18 Resultados de eventos
-- ✅ 11 Comentarios en eventos
-- ✅ 4 Noticias (3 publicadas, 1 borrador)
-- ✅ 3 Rankings personalizados
-- ✅ 23 Participantes en rankings personalizados
-- =====================================================

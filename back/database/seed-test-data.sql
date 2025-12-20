-- ============================================
-- Script de datos de prueba para BeybladePeru
-- Incluye: 100 usuarios, eventos, rankings, resultados
-- ============================================

SET FOREIGN_KEY_CHECKS=0;

-- Limpiar tablas existentes
TRUNCATE TABLE `VerificationToken`;
TRUNCATE TABLE `Comment`;
TRUNCATE TABLE `News`;
TRUNCATE TABLE `EventResult`;
TRUNCATE TABLE `EventRegistration`;
TRUNCATE TABLE `RankingParticipant`;
TRUNCATE TABLE `Event`;
TRUNCATE TABLE `CustomRanking`;
TRUNCATE TABLE `User`;

-- ============================================
-- USUARIOS (100 usuarios)
-- Nota: accumulatedGlobalPoints se actualizará automáticamente cuando se registren puntos desde el backend
-- ============================================
INSERT INTO `User` (id, bleyderId, email, password, nickname, firstName, lastName, role, emailVerified, bonusPoints, accumulatedGlobalPoints, createdAt, updatedAt)
VALUES
(1, 'BPR-000001', 'admin@beybladeperu.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'admin', 'Admin', 'Sistema', 'ADMIN', 1, 100, 0, NOW(), NOW()),
(2, 'BPR-000002', 'user002@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader002', 'Carlos', 'Fernandez', 'BEYBLADER', 1, 50, 0, NOW(), NOW()),
(3, 'BPR-000003', 'user003@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader003', 'Maria', 'Gonzales', 'BEYBLADER', 1, 25, 0, NOW(), NOW()),
(4, 'BPR-000004', 'user004@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader004', 'Jose', 'Rodriguez', 'BEYBLADER', 1, 0, 0, NOW(), NOW()),
(5, 'BPR-000005', 'user005@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader005', 'Ana', 'Martinez', 'BEYBLADER', 1, 0, 0, NOW(), NOW()),
(6, 'BPR-000006', 'user006@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader006', 'Luis', 'Garcia', 'BEYBLADER', 1, 0, 0, NOW(), NOW()),
(7, 'BPR-000007', 'user007@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader007', 'Carmen', 'Lopez', 'BEYBLADER', 1, 0, 0, NOW(), NOW()),
(8, 'BPR-000008', 'user008@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader008', 'Pedro', 'Sanchez', 'BEYBLADER', 1, 0, 0, NOW(), NOW()),
(9, 'BPR-000009', 'user009@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader009', 'Sofia', 'Ramirez', 'BEYBLADER', 1, 0, 0, NOW(), NOW()),
(10, 'BPR-000010', 'user010@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader010', 'Diego', 'Torres', 'BEYBLADER', 1, 0, 0, NOW(), NOW()),
(11, 'BPR-000011', 'user011@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader011', 'Laura', 'Flores', 'BEYBLADER', 1, 0, 0, NOW(), NOW()),
(12, 'BPR-000012', 'user012@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader012', 'Miguel', 'Vargas', 'BEYBLADER', 1, 0, 0, NOW(), NOW()),
(13, 'BPR-000013', 'user013@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader013', 'Andrea', 'Castro', 'BEYBLADER', 1, 0, 0, NOW(), NOW()),
(14, 'BPR-000014', 'user014@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader014', 'Roberto', 'Morales', 'BEYBLADER', 1, 0, 0, NOW(), NOW()),
(15, 'BPR-000015', 'user015@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader015', 'Patricia', 'Ortiz', 'BEYBLADER', 1, 0, 0, NOW(), NOW()),
(16, 'BPR-000016', 'user016@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader016', 'Jorge', 'Ruiz', 'BEYBLADER', 1, 0, 0, NOW(), NOW()),
(17, 'BPR-000017', 'user017@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader017', 'Elena', 'Diaz', 'BEYBLADER', 1, 0, 0, NOW(), NOW()),
(18, 'BPR-000018', 'user018@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader018', 'Fernando', 'Jimenez', 'BEYBLADER', 1, 0, 0, NOW(), NOW()),
(19, 'BPR-000019', 'user019@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader019', 'Isabel', 'Mendoza', 'BEYBLADER', 1, 0, 0, NOW(), NOW()),
(20, 'BPR-000020', 'user020@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader020', 'Ricardo', 'Chavez', 'BEYBLADER', 1, 0, 0, NOW(), NOW()),
(21, 'BPR-000021', 'user021@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader021', 'Gabriela', 'Reyes', 'BEYBLADER', 1, 0, 0, NOW(), NOW()),
(22, 'BPR-000022', 'user022@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader022', 'Alejandro', 'Herrera', 'BEYBLADER', 1, 0, 0, NOW(), NOW()),
(23, 'BPR-000023', 'user023@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader023', 'Valentina', 'Cruz', 'BEYBLADER', 1, 0, 0, NOW(), NOW()),
(24, 'BPR-000024', 'user024@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader024', 'Sebastian', 'Ramos', 'BEYBLADER', 1, 0, 0, NOW(), NOW()),
(25, 'BPR-000025', 'user025@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader025', 'Camila', 'Gutierrez', 'BEYBLADER', 1, 0, 0, NOW(), NOW()),
(26, 'BPR-000026', 'user026@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader026', 'Daniel', 'Pena', 'BEYBLADER', 1, 0, 0, NOW(), NOW()),
(27, 'BPR-000027', 'user027@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader027', 'Natalia', 'Romero', 'BEYBLADER', 1, 0, 0, NOW(), NOW()),
(28, 'BPR-000028', 'user028@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader028', 'Andres', 'Silva', 'BEYBLADER', 1, 0, 0, NOW(), NOW()),
(29, 'BPR-000029', 'user029@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader029', 'Paula', 'Molina', 'BEYBLADER', 1, 0, 0, NOW(), NOW()),
(30, 'BPR-000030', 'user030@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader030', 'Manuel', 'Vega', 'BEYBLADER', 1, 0, 0, NOW(), NOW()),
(31, 'BPR-000031', 'user031@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader031', 'Carolina', 'Medina', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(32, 'BPR-000032', 'user032@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader032', 'Oscar', 'Navarro', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(33, 'BPR-000033', 'user033@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader033', 'Daniela', 'Campos', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(34, 'BPR-000034', 'user034@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader034', 'Raul', 'Soto', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(35, 'BPR-000035', 'user035@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader035', 'Monica', 'Aguilar', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(36, 'BPR-000036', 'user036@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader036', 'Javier', 'Rojas', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(37, 'BPR-000037', 'user037@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader037', 'Veronica', 'Luna', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(38, 'BPR-000038', 'user038@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader038', 'Hector', 'Paz', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(39, 'BPR-000039', 'user039@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader039', 'Adriana', 'Santos', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(40, 'BPR-000040', 'user040@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader040', 'Victor', 'Gil', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(41, 'BPR-000041', 'user041@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader041', 'Rosa', 'Ortega', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(42, 'BPR-000042', 'user042@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader042', 'Eduardo', 'Leon', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(43, 'BPR-000043', 'user043@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader043', 'Claudia', 'Fuentes', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(44, 'BPR-000044', 'user044@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader044', 'Gustavo', 'Beltran', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(45, 'BPR-000045', 'user045@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader045', 'Silvia', 'Duran', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(46, 'BPR-000046', 'user046@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader046', 'Enrique', 'Rios', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(47, 'BPR-000047', 'user047@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader047', 'Gloria', 'Carrillo', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(48, 'BPR-000048', 'user048@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader048', 'Alberto', 'Cordova', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(49, 'BPR-000049', 'user049@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader049', 'Marcela', 'Guerrero', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(50, 'BPR-000050', 'user050@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader050', 'Armando', 'Paredes', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(51, 'BPR-000051', 'user051@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader051', 'Beatriz', 'Nunez', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(52, 'BPR-000052', 'user052@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader052', 'Cristian', 'Arias', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(53, 'BPR-000053', 'user053@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader053', 'Liliana', 'Lara', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(54, 'BPR-000054', 'user054@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader054', 'Martin', 'Dominguez', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(55, 'BPR-000055', 'user055@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader055', 'Rebeca', 'Marquez', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(56, 'BPR-000056', 'user056@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader056', 'Sergio', 'Caballero', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(57, 'BPR-000057', 'user057@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader057', 'Teresa', 'Valencia', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(58, 'BPR-000058', 'user058@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader058', 'Felipe', 'Ibarra', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(59, 'BPR-000059', 'user059@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader059', 'Alicia', 'Velazquez', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(60, 'BPR-000060', 'user060@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader060', 'Rodrigo', 'Mata', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(61, 'BPR-000061', 'user061@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader061', 'Lorena', 'Parra', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(62, 'BPR-000062', 'user062@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader062', 'Ivan', 'Salazar', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(63, 'BPR-000063', 'user063@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader063', 'Sandra', 'Sandoval', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(64, 'BPR-000064', 'user064@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader064', 'Emilio', 'Escobar', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(65, 'BPR-000065', 'user065@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader065', 'Angelica', 'Valdez', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(66, 'BPR-000066', 'user066@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader066', 'Ramon', 'Barrera', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(67, 'BPR-000067', 'user067@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader067', 'Roxana', 'Avila', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(68, 'BPR-000068', 'user068@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader068', 'Cesar', 'Espinoza', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(69, 'BPR-000069', 'user069@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader069', 'Mariana', 'Miranda', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(70, 'BPR-000070', 'user070@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader070', 'Julio', 'Solis', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(71, 'BPR-000071', 'user071@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader071', 'Fabiola', 'Maldonado', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(72, 'BPR-000072', 'user072@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader072', 'Arturo', 'Cabrera', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(73, 'BPR-000073', 'user073@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader073', 'Miriam', 'Delgado', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(74, 'BPR-000074', 'user074@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader074', 'Gonzalo', 'Mora', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(75, 'BPR-000075', 'user075@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader075', 'Estela', 'Cervantes', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(76, 'BPR-000076', 'user076@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader076', 'Leonardo', 'Mena', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(77, 'BPR-000077', 'user077@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader077', 'Yolanda', 'Salinas', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(78, 'BPR-000078', 'user078@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader078', 'Mauricio', 'Orozco', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(79, 'BPR-000079', 'user079@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader079', 'Lucia', 'Acosta', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(80, 'BPR-000080', 'user080@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader080', 'Gerardo', 'Peralta', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(81, 'BPR-000081', 'user081@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader081', 'Josefina', 'Trujillo', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(82, 'BPR-000082', 'user082@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader082', 'Alfredo', 'Cardenas', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(83, 'BPR-000083', 'user083@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader083', 'Norma', 'Zamora', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(84, 'BPR-000084', 'user084@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader084', 'Ignacio', 'Montes', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(85, 'BPR-000085', 'user085@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader085', 'Leticia', 'Esquivel', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(86, 'BPR-000086', 'user086@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader086', 'Salvador', 'Benitez', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(87, 'BPR-000087', 'user087@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader087', 'Elsa', 'Arellano', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(88, 'BPR-000088', 'user088@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader088', 'Francisco', 'Ochoa', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(89, 'BPR-000089', 'user089@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader089', 'Susana', 'Montoya', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(90, 'BPR-000090', 'user090@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader090', 'Ernesto', 'Juarez', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(91, 'BPR-000091', 'user091@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader091', 'Diana', 'Tapia', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(92, 'BPR-000092', 'user092@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader092', 'Ruben', 'Salas', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(93, 'BPR-000093', 'user093@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader093', 'Lidia', 'Mejia', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(94, 'BPR-000094', 'user094@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader094', 'Bernardo', 'Rangel', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(95, 'BPR-000095', 'user095@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader095', 'Irene', 'Padilla', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(96, 'BPR-000096', 'user096@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader096', 'Esteban', 'Galvan', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(97, 'BPR-000097', 'user097@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader097', 'Olga', 'Tovar', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(98, 'BPR-000098', 'user098@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader098', 'Hugo', 'Nieto', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(99, 'BPR-000099', 'user099@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader099', 'Julia', 'Arredondo', 'BEYBLADER', 0, 0, 0, NOW(), NOW()),
(100, 'BPR-000100', 'user100@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMye', 'blader100', 'Omar', 'Barrios', 'BEYBLADER', 0, 0, 0, NOW(), NOW());

-- ============================================
-- CUSTOM RANKINGS (Rankings de comunidad)
-- ============================================
INSERT INTO `CustomRanking` (id, name, slug, description, isPublished, createdAt, updatedAt)
VALUES
(1, 'Ranking Diciembre 2024', 'ranking-diciembre-2024', 'Ranking oficial de la comunidad para Diciembre 2024', 1, NOW(), NOW()),
(2, 'Ranking Noviembre 2024', 'ranking-noviembre-2024', 'Ranking oficial de la comunidad para Noviembre 2024', 1, NOW(), NOW()),
(3, 'Ranking Octubre 2024', 'ranking-octubre-2024', 'Ranking de prueba para Octubre 2024', 0, NOW(), NOW());

-- ============================================
-- EVENTOS (mezcla de eventos globales y anclados a comunidad)
-- ============================================

-- Eventos GLOBALES (customRankingId = NULL)
INSERT INTO `Event` (id, name, slug, description, date, location, category, status, customRankingId, createdAt, updatedAt)
VALUES
(1, 'Torneo Nacional Enero 2025', 'torneo-nacional-enero-2025', 'Gran torneo nacional de Beyblade', '2025-01-15 14:00:00', 'Lima, Peru', 'STANDARD', 'UPCOMING', NULL, NOW(), NOW()),
(2, 'Campeonato Standard Diciembre', 'campeonato-standard-diciembre-2024', 'Campeonato standard de fin de año', '2024-12-20 15:00:00', 'Lima, Peru', 'STANDARD', 'COMPLETED', NULL, NOW(), NOW()),
(3, 'Torneo No Meta Noviembre', 'torneo-no-meta-noviembre-2024', 'Torneo especial sin beyblades meta', '2024-11-25 16:00:00', 'Arequipa, Peru', 'NO_META', 'COMPLETED', NULL, NOW(), NOW()),
(4, 'Battle Teams Octubre', 'battle-teams-octubre-2024', 'Torneo por equipos', '2024-10-18 14:00:00', 'Cusco, Peru', 'TEAMS', 'COMPLETED', NULL, NOW(), NOW()),
(5, 'Full Attack Challenge', 'full-attack-challenge-2024', 'Solo beyblades de ataque permitidos', '2024-09-22 15:00:00', 'Lima, Peru', 'FULL_ATTACK', 'COMPLETED', NULL, NOW(), NOW());

-- Eventos ANCLADOS a ranking de comunidad Diciembre (id 1)
INSERT INTO `Event` (id, name, slug, description, date, location, category, status, customRankingId, createdAt, updatedAt)
VALUES
(6, 'Torneo Comunidad Diciembre Parte 1', 'torneo-comunidad-diciembre-parte-1', 'Primer torneo del mes', '2024-12-05 14:00:00', 'Lima, Peru', 'STANDARD', 'COMPLETED', 1, NOW(), NOW()),
(7, 'Torneo Comunidad Diciembre Parte 2', 'torneo-comunidad-diciembre-parte-2', 'Segundo torneo del mes', '2024-12-12 15:00:00', 'Lima, Peru', 'STANDARD', 'COMPLETED', 1, NOW(), NOW()),
(8, 'Torneo Comunidad Diciembre Final', 'torneo-comunidad-diciembre-final', 'Torneo final del mes', '2024-12-19 16:00:00', 'Lima, Peru', 'STANDARD', 'ONGOING', 1, NOW(), NOW());

-- Eventos ANCLADOS a ranking de comunidad Noviembre (id 2)
INSERT INTO `Event` (id, name, slug, description, date, location, category, status, customRankingId, createdAt, updatedAt)
VALUES
(9, 'Torneo Comunidad Noviembre Parte 1', 'torneo-comunidad-noviembre-parte-1', 'Primer torneo de noviembre', '2024-11-05 14:00:00', 'Lima, Peru', 'STANDARD', 'COMPLETED', 2, NOW(), NOW()),
(10, 'Torneo Comunidad Noviembre Parte 2', 'torneo-comunidad-noviembre-parte-2', 'Segundo torneo de noviembre', '2024-11-15 15:00:00', 'Lima, Peru', 'NO_META', 'COMPLETED', 2, NOW(), NOW());

-- ============================================
-- EVENT REGISTRATIONS (Inscripciones a eventos)
-- ============================================

-- Registraciones para evento global #2 (30 participantes)
INSERT INTO `EventRegistration` (userId, eventId, status, createdAt, updatedAt)
SELECT id, 2, 'APPROVED', NOW(), NOW() FROM `User` WHERE id BETWEEN 1 AND 30;

-- Registraciones para evento global #3 (25 participantes)
INSERT INTO `EventRegistration` (userId, eventId, status, createdAt, updatedAt)
SELECT id, 3, 'APPROVED', NOW(), NOW() FROM `User` WHERE id BETWEEN 5 AND 29;

-- Registraciones para evento global #4 (20 participantes)
INSERT INTO `EventRegistration` (userId, eventId, status, createdAt, updatedAt)
SELECT id, 4, 'APPROVED', NOW(), NOW() FROM `User` WHERE id BETWEEN 10 AND 29;

-- Registraciones para evento global #5 (15 participantes)
INSERT INTO `EventRegistration` (userId, eventId, status, createdAt, updatedAt)
SELECT id, 5, 'APPROVED', NOW(), NOW() FROM `User` WHERE id BETWEEN 15 AND 29;

-- Registraciones para eventos de comunidad Diciembre (eventos 6, 7, 8 - 40 participantes)
INSERT INTO `EventRegistration` (userId, eventId, status, createdAt, updatedAt)
SELECT id, 6, 'APPROVED', NOW(), NOW() FROM `User` WHERE id BETWEEN 1 AND 40;

INSERT INTO `EventRegistration` (userId, eventId, status, createdAt, updatedAt)
SELECT id, 7, 'APPROVED', NOW(), NOW() FROM `User` WHERE id BETWEEN 1 AND 40;

INSERT INTO `EventRegistration` (userId, eventId, status, createdAt, updatedAt)
SELECT id, 8, 'APPROVED', NOW(), NOW() FROM `User` WHERE id BETWEEN 1 AND 40;

-- Registraciones para eventos de comunidad Noviembre (eventos 9, 10 - 35 participantes)
INSERT INTO `EventRegistration` (userId, eventId, status, createdAt, updatedAt)
SELECT id, 9, 'APPROVED', NOW(), NOW() FROM `User` WHERE id BETWEEN 5 AND 39;

INSERT INTO `EventRegistration` (userId, eventId, status, createdAt, updatedAt)
SELECT id, 10, 'APPROVED', NOW(), NOW() FROM `User` WHERE id BETWEEN 5 AND 39;

-- ============================================
-- EVENT RESULTS (Resultados con puntos)
-- ============================================

-- Resultados para evento global #2 (top 20 con posiciones y puntos)
INSERT INTO `EventResult` (userId, eventId, position, points, createdAt)
VALUES
(2, 2, 1, 100, NOW()), (3, 2, 2, 80, NOW()), (4, 2, 3, 70, NOW()), (5, 2, 4, 60, NOW()),
(6, 2, 5, 50, NOW()), (7, 2, 6, 45, NOW()), (8, 2, 7, 40, NOW()), (9, 2, 8, 35, NOW()),
(10, 2, 9, 30, NOW()), (11, 2, 10, 28, NOW()), (12, 2, 11, 26, NOW()), (13, 2, 12, 24, NOW()),
(14, 2, 13, 22, NOW()), (15, 2, 14, 20, NOW()), (16, 2, 15, 18, NOW()), (17, 2, 16, 16, NOW()),
(18, 2, 17, 14, NOW()), (19, 2, 18, 12, NOW()), (20, 2, 19, 10, NOW()), (21, 2, 20, 8, NOW());

-- Resultados para evento global #3 (top 15)
INSERT INTO `EventResult` (userId, eventId, position, points, createdAt)
VALUES
(6, 3, 1, 100, NOW()), (7, 3, 2, 80, NOW()), (8, 3, 3, 70, NOW()), (9, 3, 4, 60, NOW()),
(10, 3, 5, 50, NOW()), (11, 3, 6, 45, NOW()), (12, 3, 7, 40, NOW()), (13, 3, 8, 35, NOW()),
(14, 3, 9, 30, NOW()), (15, 3, 10, 28, NOW()), (16, 3, 11, 26, NOW()), (17, 3, 12, 24, NOW()),
(18, 3, 13, 22, NOW()), (19, 3, 14, 20, NOW()), (20, 3, 15, 18, NOW());

-- Resultados para evento global #4 (top 12)
INSERT INTO `EventResult` (userId, eventId, position, points, createdAt)
VALUES
(10, 4, 1, 100, NOW()), (11, 4, 2, 80, NOW()), (12, 4, 3, 70, NOW()), (13, 4, 4, 60, NOW()),
(14, 4, 5, 50, NOW()), (15, 4, 6, 45, NOW()), (16, 4, 7, 40, NOW()), (17, 4, 8, 35, NOW()),
(18, 4, 9, 30, NOW()), (19, 4, 10, 28, NOW()), (20, 4, 11, 26, NOW()), (21, 4, 12, 24, NOW());

-- Resultados para evento global #5 (top 10)
INSERT INTO `EventResult` (userId, eventId, position, points, createdAt)
VALUES
(15, 5, 1, 100, NOW()), (16, 5, 2, 80, NOW()), (17, 5, 3, 70, NOW()), (18, 5, 4, 60, NOW()),
(19, 5, 5, 50, NOW()), (20, 5, 6, 45, NOW()), (21, 5, 7, 40, NOW()), (22, 5, 8, 35, NOW()),
(23, 5, 9, 30, NOW()), (24, 5, 10, 28, NOW());

-- Resultados para evento comunidad Diciembre #6 (top 25)
INSERT INTO `EventResult` (userId, eventId, position, points, createdAt)
VALUES
(2, 6, 1, 100, NOW()), (3, 6, 2, 80, NOW()), (4, 6, 3, 70, NOW()), (5, 6, 4, 60, NOW()),
(6, 6, 5, 50, NOW()), (7, 6, 6, 45, NOW()), (8, 6, 7, 40, NOW()), (9, 6, 8, 35, NOW()),
(10, 6, 9, 30, NOW()), (11, 6, 10, 28, NOW()), (12, 6, 11, 26, NOW()), (13, 6, 12, 24, NOW()),
(14, 6, 13, 22, NOW()), (15, 6, 14, 20, NOW()), (16, 6, 15, 18, NOW()), (17, 6, 16, 16, NOW()),
(18, 6, 17, 14, NOW()), (19, 6, 18, 12, NOW()), (20, 6, 19, 10, NOW()), (21, 6, 20, 8, NOW()),
(22, 6, 21, 6, NOW()), (23, 6, 22, 5, NOW()), (24, 6, 23, 4, NOW()), (25, 6, 24, 3, NOW()),
(26, 6, 25, 2, NOW());

-- Resultados para evento comunidad Diciembre #7 (top 25)
INSERT INTO `EventResult` (userId, eventId, position, points, createdAt)
VALUES
(3, 7, 1, 100, NOW()), (2, 7, 2, 80, NOW()), (5, 7, 3, 70, NOW()), (4, 7, 4, 60, NOW()),
(7, 7, 5, 50, NOW()), (6, 7, 6, 45, NOW()), (9, 7, 7, 40, NOW()), (8, 7, 8, 35, NOW()),
(11, 7, 9, 30, NOW()), (10, 7, 10, 28, NOW()), (13, 7, 11, 26, NOW()), (12, 7, 12, 24, NOW()),
(15, 7, 13, 22, NOW()), (14, 7, 14, 20, NOW()), (17, 7, 15, 18, NOW()), (16, 7, 16, 16, NOW()),
(19, 7, 17, 14, NOW()), (18, 7, 18, 12, NOW()), (21, 7, 19, 10, NOW()), (20, 7, 20, 8, NOW()),
(23, 7, 21, 6, NOW()), (22, 7, 22, 5, NOW()), (25, 7, 23, 4, NOW()), (24, 7, 24, 3, NOW()),
(27, 7, 25, 2, NOW());

-- Resultados para evento comunidad Noviembre #9 (top 20)
INSERT INTO `EventResult` (userId, eventId, position, points, createdAt)
VALUES
(5, 9, 1, 100, NOW()), (6, 9, 2, 80, NOW()), (7, 9, 3, 70, NOW()), (8, 9, 4, 60, NOW()),
(9, 9, 5, 50, NOW()), (10, 9, 6, 45, NOW()), (11, 9, 7, 40, NOW()), (12, 9, 8, 35, NOW()),
(13, 9, 9, 30, NOW()), (14, 9, 10, 28, NOW()), (15, 9, 11, 26, NOW()), (16, 9, 12, 24, NOW()),
(17, 9, 13, 22, NOW()), (18, 9, 14, 20, NOW()), (19, 9, 15, 18, NOW()), (20, 9, 16, 16, NOW()),
(21, 9, 17, 14, NOW()), (22, 9, 18, 12, NOW()), (23, 9, 19, 10, NOW()), (24, 9, 20, 8, NOW());

-- Resultados para evento comunidad Noviembre #10 (top 20)
INSERT INTO `EventResult` (userId, eventId, position, points, createdAt)
VALUES
(6, 10, 1, 100, NOW()), (5, 10, 2, 80, NOW()), (8, 10, 3, 70, NOW()), (7, 10, 4, 60, NOW()),
(10, 10, 5, 50, NOW()), (9, 10, 6, 45, NOW()), (12, 10, 7, 40, NOW()), (11, 10, 8, 35, NOW()),
(14, 10, 9, 30, NOW()), (13, 10, 10, 28, NOW()), (16, 10, 11, 26, NOW()), (15, 10, 12, 24, NOW()),
(18, 10, 13, 22, NOW()), (17, 10, 14, 20, NOW()), (20, 10, 15, 18, NOW()), (19, 10, 16, 16, NOW()),
(22, 10, 17, 14, NOW()), (21, 10, 18, 12, NOW()), (24, 10, 19, 10, NOW()), (23, 10, 20, 8, NOW());

-- ============================================
-- RANKING PARTICIPANTS (participantes en rankings de comunidad)
-- Los puntos se calculan automáticamente desde EventResult, pero agregamos algunos manualPoints
-- ============================================

-- Participantes del ranking Diciembre (top 30 usuarios)
INSERT INTO `RankingParticipant` (rankingId, userId, points, manualPoints, createdAt, updatedAt)
VALUES
(1, 2, 180, 20, NOW(), NOW()), -- points de eventos 6 y 7, + 20 manual
(1, 3, 180, 15, NOW(), NOW()),
(1, 4, 130, 10, NOW(), NOW()),
(1, 5, 130, 5, NOW(), NOW()),
(1, 6, 95, 0, NOW(), NOW()),
(1, 7, 95, 0, NOW(), NOW()),
(1, 8, 75, 0, NOW(), NOW()),
(1, 9, 75, 0, NOW(), NOW()),
(1, 10, 58, 0, NOW(), NOW()),
(1, 11, 58, 0, NOW(), NOW()),
(1, 12, 50, 0, NOW(), NOW()),
(1, 13, 50, 0, NOW(), NOW()),
(1, 14, 42, 0, NOW(), NOW()),
(1, 15, 42, 0, NOW(), NOW()),
(1, 16, 34, 0, NOW(), NOW()),
(1, 17, 34, 0, NOW(), NOW()),
(1, 18, 26, 0, NOW(), NOW()),
(1, 19, 26, 0, NOW(), NOW()),
(1, 20, 18, 0, NOW(), NOW()),
(1, 21, 18, 0, NOW(), NOW()),
(1, 22, 11, 0, NOW(), NOW()),
(1, 23, 11, 0, NOW(), NOW()),
(1, 24, 7, 0, NOW(), NOW()),
(1, 25, 7, 0, NOW(), NOW()),
(1, 26, 2, 0, NOW(), NOW()),
(1, 27, 2, 0, NOW(), NOW());

-- Participantes del ranking Noviembre (top 20 usuarios)
INSERT INTO `RankingParticipant` (rankingId, userId, points, manualPoints, createdAt, updatedAt)
VALUES
(2, 5, 180, 10, NOW(), NOW()),
(2, 6, 180, 8, NOW(), NOW()),
(2, 7, 130, 5, NOW(), NOW()),
(2, 8, 130, 0, NOW(), NOW()),
(2, 9, 95, 0, NOW(), NOW()),
(2, 10, 95, 0, NOW(), NOW()),
(2, 11, 75, 0, NOW(), NOW()),
(2, 12, 75, 0, NOW(), NOW()),
(2, 13, 58, 0, NOW(), NOW()),
(2, 14, 58, 0, NOW(), NOW()),
(2, 15, 50, 0, NOW(), NOW()),
(2, 16, 50, 0, NOW(), NOW()),
(2, 17, 42, 0, NOW(), NOW()),
(2, 18, 42, 0, NOW(), NOW()),
(2, 19, 28, 0, NOW(), NOW()),
(2, 20, 34, 0, NOW(), NOW()),
(2, 21, 26, 0, NOW(), NOW()),
(2, 22, 26, 0, NOW(), NOW()),
(2, 23, 18, 0, NOW(), NOW()),
(2, 24, 18, 0, NOW(), NOW());

-- ============================================
-- NEWS (Noticias)
-- ============================================
INSERT INTO `News` (title, slug, content, authorId, published, createdAt, updatedAt)
VALUES
('Bienvenidos a Beyblade Peru', 'bienvenidos-beyblade-peru', 'Estamos emocionados de lanzar nuestra nueva plataforma. Aquí encontrarás todos los torneos, rankings y eventos de la comunidad Beyblade en Perú.', 1, 1, NOW(), NOW()),
('Torneo Nacional 2025 Anunciado', 'torneo-nacional-2025', 'Se ha anunciado el gran Torneo Nacional de Enero 2025. ¡Inscripciones abiertas!', 1, 1, NOW(), NOW()),
('Nuevas Reglas de Torneos', 'nuevas-reglas-torneos', 'Se han actualizado las reglas oficiales para todos los torneos Standard.', 1, 1, NOW(), NOW());

-- ============================================
-- COMMENTS (algunos comentarios en eventos)
-- ============================================
INSERT INTO `Comment` (content, userId, eventId, createdAt, updatedAt)
VALUES
('¡Gran torneo! Muchas gracias por organizarlo.', 2, 2, NOW(), NOW()),
('¿A qué hora empieza exactamente?', 3, 1, NOW(), NOW()),
('Excelente nivel de competencia, fue increíble.', 4, 2, NOW(), NOW()),
('¿Habrá premios para los primeros lugares?', 5, 1, NOW(), NOW()),
('Me encantó el formato del torneo.', 6, 3, NOW(), NOW());

SET FOREIGN_KEY_CHECKS=1;

-- ============================================
-- Resumen de datos insertados:
-- - 100 usuarios (incluye 1 admin, 3 con bonusPoints)
-- - 3 rankings de comunidad (2 publicados)
-- - 10 eventos (5 globales + 5 anclados a comunidades)
-- - ~200 registraciones a eventos
-- - ~120 resultados con puntos
-- - ~46 participantes en rankings de comunidad
-- - 3 noticias
-- - 5 comentarios
-- ============================================

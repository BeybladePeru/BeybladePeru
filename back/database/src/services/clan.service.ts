/**
 * Servicio de Clanes
 * 
 * Gestiona todo lo relacionado con el sistema de clanes
 */

import { prisma } from "../lib/prisma";
import { ClanStatus, ClanRole, ClanPostType, ClanRequestStatus } from "@prisma/client";
import slugify from "slugify";

const MAX_CLAN_MEMBERS = 6;
const DAYS_TO_LEAVE_CLAN = 60; // 2 meses

// ============================================
// UTILIDADES
// ============================================

/**
 * Genera un slug único para el clan
 */
async function generateUniqueSlug(name: string): Promise<string> {
  let slug = slugify(name, { lower: true, strict: true });
  let counter = 1;
  let finalSlug = slug;

  while (await prisma.clan.findUnique({ where: { slug: finalSlug } })) {
    finalSlug = `${slug}-${counter}`;
    counter++;
  }

  return finalSlug;
}

/**
 * Valida restricciones de roles en un clan
 */
async function validateRoleConstraints(clanId: number, newRole: ClanRole, excludeUserId?: number) {
  if (newRole === ClanRole.LIDER || newRole === ClanRole.SUBLIDER) {
    const existingWithRole = await prisma.clanMember.findFirst({
      where: {
        clanId,
        role: newRole,
        userId: excludeUserId ? { not: excludeUserId } : undefined,
      },
    });

    if (existingWithRole) {
      throw new Error(`Ya existe un ${newRole} en este clan`);
    }
  }
}

// ============================================
// CRUD BÁSICO
// ============================================

/**
 * Crear solicitud de clan
 * El usuario solicita crear un clan (status PENDING)
 */
export async function createClanRequest(userId: number, data: {
  name: string;
  description?: string;
  logoUrl?: string;
}) {
  // Verificar que el usuario no esté en otro clan
  const existingMembership = await prisma.clanMember.findUnique({
    where: { userId },
  });

  if (existingMembership) {
    throw new Error("Ya perteneces a un clan");
  }

  // Verificar que no exista un clan con el mismo nombre
  const existingClan = await prisma.clan.findUnique({
    where: { name: data.name },
  });

  if (existingClan) {
    throw new Error("Ya existe un clan con ese nombre");
  }

  const slug = await generateUniqueSlug(data.name);

  const clan = await prisma.clan.create({
    data: {
      name: data.name,
      slug,
      description: data.description,
      logoUrl: data.logoUrl,
      status: ClanStatus.PENDING,
      accumulatedPoints: 0,
      members: {
        create: {
          userId,
          role: ClanRole.RECLUTA, // Temporalmente, se cambiará a LIDER al aprobar
        },
      },
    },
    include: {
      members: {
        include: {
          user: {
            select: {
              id: true,
              nickname: true,
              avatarUrl: true,
              bleyderId: true,
            },
          },
        },
      },
    },
  });

  return clan;
}

/**
 * Obtener solicitudes de clanes pendientes (Admin)
 */
export async function getClanRequests() {
  return prisma.clan.findMany({
    where: { status: ClanStatus.PENDING },
    include: {
      members: {
        include: {
          user: {
            select: {
              id: true,
              nickname: true,
              avatarUrl: true,
              bleyderId: true,
              email: true,
            },
          },
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });
}

/**
 * Aprobar clan (Admin)
 * Cambia el status a APPROVED y asigna rol LIDER al creador
 */
export async function approveClan(clanId: number) {
  const clan = await prisma.clan.findUnique({
    where: { id: clanId },
    include: { members: true },
  });

  if (!clan) {
    throw new Error("Clan no encontrado");
  }

  if (clan.status !== ClanStatus.PENDING) {
    throw new Error("El clan ya ha sido procesado");
  }

  // El primer miembro es el creador
  const creator = clan.members[0];

  if (!creator) {
    throw new Error("El clan no tiene miembros");
  }

  // Actualizar clan a APPROVED y el miembro a LIDER
  await prisma.$transaction([
    prisma.clan.update({
      where: { id: clanId },
      data: { status: ClanStatus.APPROVED },
    }),
    prisma.clanMember.update({
      where: { id: creator.id },
      data: { role: ClanRole.LIDER },
    }),
  ]);

  return prisma.clan.findUnique({
    where: { id: clanId },
    include: {
      members: {
        include: {
          user: {
            select: {
              id: true,
              nickname: true,
              avatarUrl: true,
              bleyderId: true,
            },
          },
        },
      },
    },
  });
}

/**
 * Rechazar clan (Admin)
 * Elimina la membresía del creador para que pueda crear/unirse a otro clan
 */
export async function rejectClan(clanId: number) {
  await prisma.$transaction([
    prisma.clanMember.deleteMany({ where: { clanId } }),
    prisma.clan.update({ where: { id: clanId }, data: { status: ClanStatus.REJECTED } }),
  ]);
}

/**
 * Obtener clan por slug (solo clanes aprobados)
 */
export async function getClanBySlug(slug: string) {
  return prisma.clan.findFirst({
    where: { slug, status: ClanStatus.APPROVED },
    include: {
      members: {
        include: {
          user: {
            select: {
              id: true,
              nickname: true,
              avatarUrl: true,
              bleyderId: true,
            },
          },
        },
        orderBy: [
          { role: "asc" }, // LIDER primero
          { joinedAt: "asc" },
        ],
      },
      _count: {
        select: {
          members: true,
          posts: true,
          activityLogs: true,
        },
      },
    },
  });
}

/**
 * Obtener todos los clanes aprobados
 */
export async function getAllClans() {
  return prisma.clan.findMany({
    where: { status: ClanStatus.APPROVED },
    include: {
      _count: {
        select: { members: true },
      },
    },
    orderBy: { accumulatedPoints: "desc" },
  });
}

/**
 * Obtener ranking de clanes
 */
export async function getClanRanking() {
  return getAllClans(); // Ya viene ordenado por puntos
}

/**
 * Eliminar clan (Admin)
 */
export async function deleteClan(clanId: number) {
  return prisma.clan.delete({
    where: { id: clanId },
  });
}

/**
 * Actualizar información del clan
 * Solo el líder puede actualizar
 */
export async function updateClan(
  clanId: number,
  userId: number,
  data: {
    description?: string;
    logoUrl?: string;
  }
) {
  // Validar que quien actualiza sea el líder
  const leader = await prisma.clanMember.findFirst({
    where: {
      clanId,
      userId,
      role: ClanRole.LIDER,
    },
  });

  if (!leader) {
    throw new Error("Solo el líder puede actualizar la información del clan");
  }

  // Actualizar clan — undefined omite el campo, string vacío lo limpia (null)
  const updatedClan = await prisma.clan.update({
    where: { id: clanId },
    data: {
      ...(data.description !== undefined && { description: data.description || null }),
      ...(data.logoUrl !== undefined && { logoUrl: data.logoUrl || null }),
    },
    include: {
      members: {
        include: {
          user: {
            select: {
              id: true,
              nickname: true,
              avatarUrl: true,
              bleyderId: true,
            },
          },
        },
      },
    },
  });

  return updatedClan;
}

// ============================================
// GESTIÓN DE MIEMBROS
// ============================================

/**
 * Añadir miembro al clan
 * Solo líder o sublíder pueden hacerlo
 */
export async function addMemberToClan(
  clanId: number,
  userId: number,
  leaderId: number,
  role: ClanRole = ClanRole.RECLUTA
) {
  // Validar que quien añade sea líder o sublíder
  const leader = await prisma.clanMember.findFirst({
    where: {
      clanId,
      userId: leaderId,
      role: { in: [ClanRole.LIDER, ClanRole.SUBLIDER] },
    },
  });

  if (!leader) {
    throw new Error("No tienes permisos para añadir miembros");
  }

  // Verificar que el clan no esté lleno
  const memberCount = await prisma.clanMember.count({
    where: { clanId },
  });

  if (memberCount >= MAX_CLAN_MEMBERS) {
    throw new Error(`El clan ha alcanzado el límite de ${MAX_CLAN_MEMBERS} miembros`);
  }

  // Verificar que el usuario no esté en otro clan
  const existingMembership = await prisma.clanMember.findUnique({
    where: { userId },
  });

  if (existingMembership) {
    throw new Error("El usuario ya pertenece a un clan");
  }

  // Validar restricciones de rol
  await validateRoleConstraints(clanId, role);

  // Añadir miembro
  return prisma.clanMember.create({
    data: {
      clanId,
      userId,
      role,
    },
    include: {
      user: {
        select: {
          id: true,
          nickname: true,
          avatarUrl: true,
          bleyderId: true,
        },
      },
    },
  });
}

/**
 * Expulsar miembro del clan
 * Solo líder puede hacerlo
 */
export async function removeMemberFromClan(clanId: number, userId: number, leaderId: number) {
  // Validar que quien expulsa sea líder
  const leader = await prisma.clanMember.findFirst({
    where: {
      clanId,
      userId: leaderId,
      role: ClanRole.LIDER,
    },
  });

  if (!leader) {
    throw new Error("Solo el líder puede expulsar miembros");
  }

  // No puede expulsarse a sí mismo
  if (userId === leaderId) {
    throw new Error("El líder no puede expulsarse a sí mismo");
  }

  // Expulsar
  return prisma.clanMember.delete({
    where: {
      userId,
    },
  });
}

/**
 * Verifica si un usuario pertenece a algún clan.
 * Se usa para evitar que un usuario solicite crear un segundo clan.
 *
 * @param userId - ID del usuario.
 * @returns Objeto con `hasClan: true` si el usuario tiene membresía activa.
 */
export async function getUserMembership(userId: number): Promise<{ hasClan: boolean }> {
  const membership = await prisma.clanMember.findUnique({
    where: { userId },
    select: { clanId: true },
  });

  return { hasClan: membership !== null };
}

/**
 * Verifica si un usuario puede abandonar el clan
 * Debe haber pasado al menos 2 meses (60 días)
 */
export async function canLeaveClan(userId: number): Promise<boolean> {
  const membership = await prisma.clanMember.findUnique({
    where: { userId },
    select: { joinedAt: true, role: true },
  });

  if (!membership) {
    return false;
  }

  // El líder no puede abandonar el clan
  if (membership.role === ClanRole.LIDER) {
    return false;
  }

  const daysSinceJoined = Math.floor(
    (Date.now() - membership.joinedAt.getTime()) / (1000 * 60 * 60 * 24)
  );

  return daysSinceJoined >= DAYS_TO_LEAVE_CLAN;
}

/**
 * Usuario abandona el clan
 */
export async function leaveClan(userId: number) {
  const canLeave = await canLeaveClan(userId);

  if (!canLeave) {
    const membership = await prisma.clanMember.findUnique({
      where: { userId },
      select: { role: true, joinedAt: true },
    });

    if (membership?.role === ClanRole.LIDER) {
      throw new Error("El líder no puede abandonar el clan. Transfiere el liderazgo primero.");
    }

    const daysSinceJoined = Math.floor(
      (Date.now() - (membership?.joinedAt.getTime() || 0)) / (1000 * 60 * 60 * 24)
    );
    const daysRemaining = DAYS_TO_LEAVE_CLAN - daysSinceJoined;

    throw new Error(
      `Debes esperar ${daysRemaining} días más para abandonar el clan (mínimo 2 meses)`
    );
  }

  return prisma.clanMember.delete({
    where: { userId },
  });
}

/**
 * Cambiar rol de un miembro
 * Solo líder puede hacerlo
 */
export async function updateMemberRole(
  clanId: number,
  userId: number,
  newRole: ClanRole,
  leaderId: number
) {
  // Validar que quien cambia sea líder
  const leader = await prisma.clanMember.findFirst({
    where: {
      clanId,
      userId: leaderId,
      role: ClanRole.LIDER,
    },
  });

  if (!leader) {
    throw new Error("Solo el líder puede cambiar roles");
  }

  // No puede cambiar su propio rol
  if (userId === leaderId) {
    throw new Error("No puedes cambiar tu propio rol");
  }

  // Validar restricciones de rol
  await validateRoleConstraints(clanId, newRole, userId);

  // Cambiar rol
  return prisma.clanMember.update({
    where: {
      userId,
    },
    data: { role: newRole },
    include: {
      user: {
        select: {
          id: true,
          nickname: true,
          avatarUrl: true,
          bleyderId: true,
        },
      },
    },
  });
}

/**
 * Transferir liderazgo a otro miembro
 * Solo el líder puede hacerlo
 */
export async function transferLeadership(clanId: number, currentLeaderId: number, newLeaderId: number) {
  if (currentLeaderId === newLeaderId) {
    throw new Error("No puedes transferirte el liderazgo a ti mismo");
  }

  const [currentLeaderMember, newLeaderMember] = await Promise.all([
    prisma.clanMember.findFirst({ where: { clanId, userId: currentLeaderId, role: ClanRole.LIDER } }),
    prisma.clanMember.findFirst({ where: { clanId, userId: newLeaderId } }),
  ]);

  if (!currentLeaderMember) {
    throw new Error("No eres el líder de este clan");
  }
  if (!newLeaderMember) {
    throw new Error("El usuario no es miembro de este clan");
  }

  await prisma.$transaction([
    prisma.clanMember.update({ where: { id: currentLeaderMember.id }, data: { role: ClanRole.MIEMBRO } }),
    prisma.clanMember.update({ where: { id: newLeaderMember.id }, data: { role: ClanRole.LIDER } }),
  ]);

  return { success: true };
}

// ============================================
// SOLICITUDES DE INGRESO
// ============================================

/**
 * Crear solicitud para unirse a un clan
 */
export async function createJoinRequest(userId: number, clanId: number, message?: string) {
  // Verificar que el usuario no esté en otro clan
  const existingMembership = await prisma.clanMember.findUnique({
    where: { userId },
  });

  if (existingMembership) {
    throw new Error("Ya perteneces a un clan");
  }

  // Verificar que el clan exista y esté aprobado
  const clan = await prisma.clan.findUnique({
    where: { id: clanId },
    include: { _count: { select: { members: true } } },
  });

  if (!clan || clan.status !== ClanStatus.APPROVED) {
    throw new Error("Clan no encontrado o no disponible");
  }

  // Verificar que el clan no esté lleno
  if (clan._count.members >= MAX_CLAN_MEMBERS) {
    throw new Error(`El clan ha alcanzado el límite de ${MAX_CLAN_MEMBERS} miembros`);
  }

  const userSelect = { select: { id: true, nickname: true, avatarUrl: true, bleyderId: true } };

  // Verificar si ya existe una solicitud previa para este clan
  const existingRequest = await prisma.clanJoinRequest.findUnique({
    where: { clanId_userId: { clanId, userId } },
  });

  if (existingRequest) {
    if (existingRequest.status === ClanRequestStatus.PENDING) {
      throw new Error("Ya tienes una solicitud pendiente para este clan");
    }
    if (existingRequest.status === ClanRequestStatus.ACCEPTED) {
      throw new Error("Ya eres miembro de este clan");
    }
    // Si fue rechazada, permitir re-solicitar
    return prisma.clanJoinRequest.update({
      where: { id: existingRequest.id },
      data: { status: ClanRequestStatus.PENDING, message },
      include: { user: userSelect },
    });
  }

  return prisma.clanJoinRequest.create({
    data: { clanId, userId, message, status: ClanRequestStatus.PENDING },
    include: { user: userSelect },
  });
}

/**
 * Obtener solicitudes de ingreso de un clan
 * Solo líder o sublíder pueden verlas
 */
export async function getClanJoinRequests(clanId: number, requesterId: number) {
  // Validar que sea líder o sublíder
  const member = await prisma.clanMember.findFirst({
    where: {
      clanId,
      userId: requesterId,
      role: { in: [ClanRole.LIDER, ClanRole.SUBLIDER] },
    },
  });

  if (!member) {
    throw new Error("No tienes permisos para ver las solicitudes");
  }

  return prisma.clanJoinRequest.findMany({
    where: {
      clanId,
      status: ClanRequestStatus.PENDING,
    },
    include: {
      user: {
        select: {
          id: true,
          nickname: true,
          avatarUrl: true,
          bleyderId: true,
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });
}

/**
 * Aceptar solicitud de ingreso
 * Solo líder o sublíder pueden hacerlo
 */
export async function acceptJoinRequest(requestId: number, leaderId: number) {
  const request = await prisma.clanJoinRequest.findUnique({
    where: { id: requestId },
    include: { clan: { include: { _count: { select: { members: true } } } } },
  });

  if (!request) {
    throw new Error("Solicitud no encontrada");
  }

  // Validar que sea líder o sublíder
  const leader = await prisma.clanMember.findFirst({
    where: {
      clanId: request.clanId,
      userId: leaderId,
      role: { in: [ClanRole.LIDER, ClanRole.SUBLIDER] },
    },
  });

  if (!leader) {
    throw new Error("No tienes permisos para aceptar solicitudes");
  }

  // Verificar que el clan no esté lleno
  if (request.clan._count.members >= MAX_CLAN_MEMBERS) {
    throw new Error(`El clan ha alcanzado el límite de ${MAX_CLAN_MEMBERS} miembros`);
  }

  // Verificar que el usuario no esté en otro clan
  const existingMembership = await prisma.clanMember.findUnique({
    where: { userId: request.userId },
  });

  if (existingMembership) {
    throw new Error("El usuario ya pertenece a un clan");
  }

  // Aceptar solicitud, añadir miembro y cerrar otras solicitudes pendientes del usuario
  await prisma.$transaction([
    prisma.clanJoinRequest.update({
      where: { id: requestId },
      data: { status: ClanRequestStatus.ACCEPTED },
    }),
    prisma.clanMember.create({
      data: { clanId: request.clanId, userId: request.userId, role: ClanRole.RECLUTA },
    }),
    prisma.clanJoinRequest.updateMany({
      where: { userId: request.userId, status: ClanRequestStatus.PENDING, id: { not: requestId } },
      data: { status: ClanRequestStatus.REJECTED },
    }),
  ]);

  return { success: true };
}

/**
 * Rechazar solicitud de ingreso
 */
export async function rejectJoinRequest(requestId: number, leaderId: number) {
  const request = await prisma.clanJoinRequest.findUnique({
    where: { id: requestId },
  });

  if (!request) {
    throw new Error("Solicitud no encontrada");
  }

  // Validar que sea líder o sublíder
  const leader = await prisma.clanMember.findFirst({
    where: {
      clanId: request.clanId,
      userId: leaderId,
      role: { in: [ClanRole.LIDER, ClanRole.SUBLIDER] },
    },
  });

  if (!leader) {
    throw new Error("No tienes permisos para rechazar solicitudes");
  }

  return prisma.clanJoinRequest.update({
    where: { id: requestId },
    data: { status: ClanRequestStatus.REJECTED },
  });
}

// ============================================
// MURO DEL CLAN
// ============================================

/**
 * Crear publicación en el muro del clan
 */
export async function createClanPost(
  clanId: number,
  userId: number,
  data: {
    type: ClanPostType;
    content?: string;
    imageUrl?: string;
  }
) {
  // Verificar que sea miembro del clan
  const member = await prisma.clanMember.findFirst({
    where: { clanId, userId },
  });

  if (!member) {
    throw new Error("Solo los miembros pueden publicar en el muro");
  }

  return prisma.clanPost.create({
    data: {
      clanId,
      authorId: userId,
      type: data.type,
      content: data.content,
      imageUrl: data.imageUrl,
    },
    include: {
      author: {
        select: {
          id: true,
          nickname: true,
          avatarUrl: true,
          bleyderId: true,
        },
      },
    },
  });
}

/**
 * Obtener publicaciones del muro
 */
export async function getClanPosts(clanId: number, limit: number = 50) {
  return prisma.clanPost.findMany({
    where: { clanId },
    include: {
      author: {
        select: {
          id: true,
          nickname: true,
          avatarUrl: true,
          bleyderId: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

/**
 * Eliminar publicación del muro
 * Solo el autor o el líder pueden hacerlo
 */
export async function deleteClanPost(postId: number, userId: number) {
  const post = await prisma.clanPost.findUnique({
    where: { id: postId },
  });

  if (!post) {
    throw new Error("Publicación no encontrada");
  }

  // Verificar si es el autor
  if (post.authorId === userId) {
    return prisma.clanPost.delete({ where: { id: postId } });
  }

  // Verificar si es líder del clan
  const leader = await prisma.clanMember.findFirst({
    where: {
      clanId: post.clanId,
      userId,
      role: ClanRole.LIDER,
    },
  });

  if (leader) {
    return prisma.clanPost.delete({ where: { id: postId } });
  }

  throw new Error("No tienes permisos para eliminar esta publicación");
}

// ============================================
// ACTIVIDAD Y PUNTOS
// ============================================

/**
 * Añade puntos a un clan y crea log de actividad
 * Se llama automáticamente desde event-result.service.ts
 */
export async function addPointsToClan(
  clanId: number,
  userId: number,
  eventId: number,
  points: number
) {
  // Incrementar puntos del clan
  await prisma.clan.update({
    where: { id: clanId },
    data: {
      accumulatedPoints: { increment: points },
    },
  });

  // Crear log de actividad
  await prisma.clanActivityLog.create({
    data: {
      clanId,
      userId,
      eventId,
      points,
    },
  });
}

/**
 * Obtiene el historial de actividad de un clan
 */
export async function getClanActivityLogs(clanId: number, limit: number = 50) {
  return prisma.clanActivityLog.findMany({
    where: { clanId },
    include: {
      user: {
        select: {
          nickname: true,
          avatarUrl: true,
          bleyderId: true,
        },
      },
      event: {
        select: {
          name: true,
          slug: true,
          date: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

/**
 * Obtiene estadísticas de un clan
 */
export async function getClanStats(clanId: number) {
  const [clan, totalEvents, topContributors] = await Promise.all([
    prisma.clan.findUnique({
      where: { id: clanId },
      include: {
        _count: { select: { members: true, posts: true, activityLogs: true } },
      },
    }),
    // Eventos únicos en los que participaron miembros
    prisma.clanActivityLog.groupBy({
      by: ["eventId"],
      where: { clanId, eventId: { not: null } },
      _count: { eventId: true },
    }),
    // Top contribuidores
    prisma.clanActivityLog.groupBy({
      by: ["userId"],
      where: { clanId },
      _sum: { points: true },
      orderBy: { _sum: { points: "desc" } },
      take: 10,
    }),
  ]);

  if (!clan) {
    throw new Error("Clan no encontrado");
  }

  // Obtener información de los top contribuidores
  const contributorIds = topContributors.map((c) => c.userId);
  const users = await prisma.user.findMany({
    where: { id: { in: contributorIds } },
    select: { id: true, nickname: true, avatarUrl: true, bleyderId: true },
  });

  const userMap = new Map(users.map((u) => [u.id, u]));

  return {
    clan,
    stats: {
      totalMembers: clan._count.members,
      totalPoints: clan.accumulatedPoints,
      totalEvents: totalEvents.length,
      totalPosts: clan._count.posts,
      totalActivities: clan._count.activityLogs,
    },
    topContributors: topContributors.map((c) => ({
      user: userMap.get(c.userId),
      totalPoints: c._sum.points || 0,
    })),
  };
}

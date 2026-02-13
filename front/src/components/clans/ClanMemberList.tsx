/**
 * ClanMemberList - Lista de miembros del clan con roles
 * 
 * Muestra miembros ordenados por rol (LIDER primero)
 * Permite gestionar roles si el usuario tiene permisos
 */

"use client";

import { Crown, Star, Shield, User2, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { ClanMember, ClanRole } from "@/types/clan";
import { THEME_CLASSES } from "@/lib/constants/theme";
import Image from "next/image";

interface ClanMemberListProps {
  members: ClanMember[];
  canManage?: boolean;
  onRemoveMember?: (userId: number) => void;
  onChangeRole?: (userId: number, newRole: ClanRole) => void;
  currentUserId?: number;
}

const ROLE_CONFIG = {
  LIDER: {
    label: "Líder",
    icon: Crown,
    color: "text-yellow-400",
    bgColor: "bg-yellow-500/20",
    borderColor: "border-yellow-500/40",
  },
  SUBLIDER: {
    label: "Sublíder",
    icon: Star,
    color: "text-purple-400",
    bgColor: "bg-purple-500/20",
    borderColor: "border-purple-500/40",
  },
  VETERANO: {
    label: "Veterano",
    icon: Shield,
    color: "text-blue-400",
    bgColor: "bg-blue-500/20",
    borderColor: "border-blue-500/40",
  },
  MIEMBRO: {
    label: "Miembro",
    icon: User2,
    color: "text-green-400",
    bgColor: "bg-green-500/20",
    borderColor: "border-green-500/40",
  },
  RECLUTA: {
    label: "Recluta",
    icon: User2,
    color: "text-gray-400",
    bgColor: "bg-gray-500/20",
    borderColor: "border-gray-500/40",
  },
};

export function ClanMemberList({
  members,
  canManage = false,
  onRemoveMember,
  onChangeRole,
  currentUserId,
}: ClanMemberListProps) {
  if (members.length === 0) {
    return (
      <div className={`${THEME_CLASSES.CARD_BASE} p-8 text-center`}>
        <User2 className="w-12 h-12 text-gray-600 mx-auto mb-3" />
        <p className={THEME_CLASSES.TEXT_TERTIARY}>No hay miembros aún</p>
      </div>
    );
  }

  // Ordenar por rol (LIDER primero)
  const sortedMembers = [...members].sort((a, b) => {
    const roleOrder = { LIDER: 0, SUBLIDER: 1, VETERANO: 2, MIEMBRO: 3, RECLUTA: 4 };
    return roleOrder[a.role] - roleOrder[b.role];
  });

  return (
    <div className="space-y-3">
      {sortedMembers.map((member) => {
        const roleConfig = ROLE_CONFIG[member.role];
        const RoleIcon = roleConfig.icon;
        const isCurrentUser = member.userId === currentUserId;
        const isLeader = member.role === "LIDER";

        return (
          <div
            key={member.id}
            className={`${THEME_CLASSES.CARD_BASE} p-4 hover:border-blue-400/30 transition-all`}
          >
            <div className="flex items-center gap-4">
              {/* Avatar */}
              <div className="flex-shrink-0">
                {member.user?.avatarUrl ? (
                  <Image
                    src={member.user.avatarUrl}
                    alt={member.user.nickname}
                    width={48}
                    height={48}
                    className="rounded-full"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center">
                    <User2 className="w-6 h-6 text-gray-500" />
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-semibold text-white truncate">
                    {member.user?.nickname}
                  </h4>
                  {isCurrentUser && (
                    <span className="px-2 py-0.5 bg-blue-500/20 border border-blue-500/40 rounded text-xs text-blue-400">
                      Tú
                    </span>
                  )}
                </div>

                {/* Badge de rol */}
                <div
                  className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium border ${roleConfig.bgColor} ${roleConfig.color} ${roleConfig.borderColor}`}
                >
                  <RoleIcon className="w-3 h-3" />
                  <span>{roleConfig.label}</span>
                </div>

                {/* Fecha de ingreso */}
                <p className="text-xs text-gray-500 mt-1">
                  Unido: {new Date(member.joinedAt).toLocaleDateString()}
                </p>
              </div>

              {/* Acciones (solo si puede gestionar y no es líder ni el usuario actual) */}
              {canManage && !isLeader && !isCurrentUser && onRemoveMember && (
                <Button
                  variant="danger"
                  size="sm"
                  icon={X}
                  onClick={() => onRemoveMember(member.userId)}
                >
                  Expulsar
                </Button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/**
 * ClanMemberList - Lista de miembros del clan con roles
 * 
 * Muestra miembros ordenados por rol (LIDER primero)
 * Permite gestionar roles si el usuario tiene permisos
 */

"use client";

import { X, User2, Crown } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { ClanMember, ClanRole } from "@/types/clan";
import { THEME_CLASSES } from "@/lib/constants/theme";
import { ROLE_CONFIG, sortMembersByRole } from "@/lib/utils/clan-utils";
import Image from "next/image";

interface ClanMemberListProps {
  members: ClanMember[];
  canManage?: boolean;
  onRemoveMember?: (userId: number) => void;
  onChangeRole?: (userId: number, newRole: ClanRole) => void;
  onTransferLeadership?: (userId: number) => void;
  currentUserId?: number;
}

export function ClanMemberList({
  members,
  canManage = false,
  onRemoveMember,
  onChangeRole,
  onTransferLeadership,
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

  // Ordenar usando utilidad centralizada
  const sortedMembers = sortMembersByRole(members);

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
              {canManage && !isLeader && !isCurrentUser && (
                <div className="flex gap-2">
                  {onTransferLeadership && (
                    <Button
                      variant="secondary"
                      size="sm"
                      icon={Crown}
                      onClick={() => onTransferLeadership(member.userId)}
                    >
                      Hacer Líder
                    </Button>
                  )}
                  {onRemoveMember && (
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
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

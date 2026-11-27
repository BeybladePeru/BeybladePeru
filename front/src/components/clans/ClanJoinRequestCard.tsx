/**
 * ClanJoinRequestCard - Card para mostrar solicitudes de ingreso
 * 
 * Permite aceptar o rechazar solicitudes (solo líder/sublíder)
 */

"use client";

import { User2, Check, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { ClanJoinRequest } from "@/types/clan";
import { THEME_CLASSES } from "@/lib/constants/theme";
import Image from "next/image";

interface ClanJoinRequestCardProps {
  request: ClanJoinRequest;
  onAccept: (requestId: number) => void;
  onReject: (requestId: number) => void;
  isProcessing?: boolean;
}

export function ClanJoinRequestCard({
  request,
  onAccept,
  onReject,
  isProcessing = false,
}: ClanJoinRequestCardProps) {
  return (
    <div className={`${THEME_CLASSES.CARD_BASE} p-4`}>
      <div className="flex items-start gap-4">
        {/* Avatar */}
        <div className="flex-shrink-0">
          {request.user?.avatarUrl ? (
            <Image
              src={request.user.avatarUrl}
              alt={request.user.nickname}
              width={56}
              height={56}
              className="rounded-full"
            />
          ) : (
            <div className="w-14 h-14 rounded-full bg-slate-800 flex items-center justify-center">
              <User2 className="w-7 h-7 text-gray-500" />
            </div>
          )}
        </div>

        {/* Contenido */}
        <div className="flex-1 min-w-0">
          <div className="mb-3">
            <h4 className="font-semibold text-white text-lg">
              {request.user?.nickname}
            </h4>
            <p className="text-sm text-gray-400">
              ID: {request.user?.bleyderId}
            </p>
          </div>

          {/* Mensaje */}
          {request.message && (
            <div className="bg-black/20 p-3 rounded-lg border border-white/10 mb-3">
              <p className="text-sm text-gray-300 italic">&quot;{request.message}&quot;</p>
            </div>
          )}

          {/* Fecha */}
          <p className="text-xs text-gray-500 mb-3">
            Solicitó: {new Date(request.createdAt).toLocaleString()}
          </p>

          {/* Acciones */}
          <div className="flex gap-2">
            <Button
              variant="success"
              size="sm"
              icon={Check}
              onClick={() => onAccept(request.id)}
              disabled={isProcessing}
              className="flex-1"
            >
              Aceptar
            </Button>
            <Button
              variant="danger"
              size="sm"
              icon={X}
              onClick={() => onReject(request.id)}
              disabled={isProcessing}
              className="flex-1"
            >
              Rechazar
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

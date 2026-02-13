/**
 * Página de detalle de clan
 * 
 * Muestra perfil completo del clan: info, miembros, muro, actividad
 * Permite gestionar el clan si eres líder/sublíder
 */

"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "@/hooks/useSession";
import { PageLayout } from "@/components/layouts/PageLayout";
import { ClanMemberList } from "@/components/clans/ClanMemberList";
import { ClanWall } from "@/components/clans/ClanWall";
import { ClanActivityTimeline } from "@/components/clans/ClanActivityTimeline";
import { ClanJoinRequestCard } from "@/components/clans/ClanJoinRequestCard";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { ClanPostForm } from "@/components/forms/ClanPostForm";
import { LoadingState } from "@/components/ranking/LoadingState";
import { clanService } from "@/lib/services/clan.service";
import type { Clan, ClanJoinRequest as ClanJoinRequestType } from "@/types/clan";
import { THEME_CLASSES, cn } from "@/lib/constants/theme";
import {
  Shield,
  Users,
  Trophy,
  ArrowLeft,
  UserPlus,
  LogOut,
  Crown,
  MessageSquare,
} from "lucide-react";
import Image from "next/image";

export default function ClanDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session, status } = useSession();
  const slug = params.slug as string;

  const [clan, setClan] = useState<Clan | null>(null);
  const [joinRequests, setJoinRequests] = useState<ClanJoinRequestType[]>([]);
  const [activeTab, setActiveTab] = useState<"wall" | "members" | "activity" | "requests">("wall");
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");
  const [showPostModal, setShowPostModal] = useState(false);

  // Verificar permisos del usuario
  const userMembership = clan?.members?.find((m) => m.userId === session?.user?.id);
  const isLeader = userMembership?.role === "LIDER";
  const isSubleader = userMembership?.role === "SUBLIDER";
  const canManage = isLeader || isSubleader;
  const isMember = !!userMembership;

  useEffect(() => {
    if (slug) {
      loadClanData();
    }
  }, [slug]);

  useEffect(() => {
    // Cargar solicitudes si es líder/sublíder
    if (canManage && activeTab === "requests" && clan) {
      loadJoinRequests();
    }
  }, [canManage, activeTab, clan]);

  const loadClanData = async () => {
    try {
      setIsLoading(true);
      const data = await clanService.getClanBySlug(slug);
      setClan(data);
    } catch (err: any) {
      setError(err.message || "Error al cargar clan");
    } finally {
      setIsLoading(false);
    }
  };

  const loadJoinRequests = async () => {
    if (!clan) return;
    try {
      const token = localStorage.getItem("auth_token");
      if (!token) return;
      const requests = await clanService.getJoinRequests(clan.id, token);
      setJoinRequests(requests);
    } catch (err: any) {
      console.error("Error al cargar solicitudes:", err);
    }
  };

  const handleJoinClan = async () => {
    if (!clan || !session) return;

    const message = prompt("¿Por qué quieres unirte a este clan? (opcional)");
    if (message === null) return; // Usuario canceló

    try {
      setIsProcessing(true);
      const token = localStorage.getItem("auth_token");
      if (!token) throw new Error("No estás autenticado");

      await clanService.createJoinRequest(slug, { message: message || undefined }, token);
      alert("¡Solicitud enviada! El líder del clan la revisará pronto.");
      await loadClanData();
    } catch (err: any) {
      alert(err.response?.data?.error || err.message || "Error al enviar solicitud");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleLeaveClan = async () => {
    if (!confirm("¿Estás seguro de que quieres abandonar este clan?")) return;

    try {
      setIsProcessing(true);
      const token = localStorage.getItem("auth_token");
      if (!token) throw new Error("No estás autenticado");

      await clanService.leaveClan(token);
      alert("Has abandonado el clan");
      router.push("/clans");
    } catch (err: any) {
      alert(err.response?.data?.error || err.message || "Error al abandonar clan");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRemoveMember = async (userId: number) => {
    if (!clan || !confirm("¿Expulsar a este miembro del clan?")) return;

    try {
      const token = localStorage.getItem("auth_token");
      if (!token) return;

      await clanService.removeMember(clan.id, userId, token);
      await loadClanData();
    } catch (err: any) {
      alert(err.response?.data?.error || "Error al expulsar miembro");
    }
  };

  const handleAcceptRequest = async (requestId: number) => {
    try {
      setIsProcessing(true);
      const token = localStorage.getItem("auth_token");
      if (!token) return;

      await clanService.acceptJoinRequest(requestId, token);
      await loadJoinRequests();
      await loadClanData();
    } catch (err: any) {
      alert(err.response?.data?.error || "Error al aceptar solicitud");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRejectRequest = async (requestId: number) => {
    try {
      setIsProcessing(true);
      const token = localStorage.getItem("auth_token");
      if (!token) return;

      await clanService.rejectJoinRequest(requestId, token);
      await loadJoinRequests();
    } catch (err: any) {
      alert(err.response?.data?.error || "Error al rechazar solicitud");
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePostSuccess = () => {
    setShowPostModal(false);
    // Recargar para mostrar nuevo post
    if (activeTab === "wall") {
      loadClanData();
    }
  };

  if (isLoading) {
    return (
      <PageLayout>
        <div className="min-h-screen py-20 flex items-center justify-center">
          <LoadingState />
        </div>
      </PageLayout>
    );
  }

  if (error || !clan) {
    return (
      <PageLayout>
        <div className="min-h-screen py-20 px-4">
          <div className="max-w-2xl mx-auto text-center">
            <div className="p-6 bg-red-500/10 border border-red-500/30 rounded-lg mb-6">
              <p className="text-red-400">{error || "Clan no encontrado"}</p>
            </div>
            <Button variant="secondary" onClick={() => router.push("/clans")}>
              Volver a Clanes
            </Button>
          </div>
        </div>
      </PageLayout>
    );
  }

  const memberCount = clan._count?.members ?? clan.members?.length ?? 0;
  const isFull = memberCount >= 6;

  return (
    <PageLayout>
      <div className="min-h-screen py-20 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Botón volver */}
          <Button
            variant="ghost"
            icon={ArrowLeft}
            onClick={() => router.push("/clans")}
            className="mb-6"
          >
            Volver a Clanes
          </Button>

          {/* Header del clan */}
          <div className={cn(THEME_CLASSES.CARD_BASE, "p-8 mb-8")}>
            <div className="flex items-start gap-6 mb-6">
              {/* Logo */}
              <div className="flex-shrink-0">
                {clan.logoUrl ? (
                  <Image
                    src={clan.logoUrl}
                    alt={clan.name}
                    width={100}
                    height={100}
                    className="rounded-lg border-2 border-blue-500/40"
                  />
                ) : (
                  <div className="w-[100px] h-[100px] rounded-lg border-2 border-blue-500/40 bg-blue-500/20 flex items-center justify-center">
                    <Shield className="w-12 h-12 text-blue-400" />
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1">
                <h1 className="text-4xl font-bold text-white mb-2">{clan.name}</h1>
                {clan.description && (
                  <p className={cn("mb-4", THEME_CLASSES.TEXT_SECONDARY)}>{clan.description}</p>
                )}

                {/* Stats inline */}
                <div className="flex flex-wrap gap-4 mb-4">
                  <div className="flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-yellow-400" />
                    <span className="text-white font-semibold">
                      {clan.accumulatedPoints.toLocaleString()}
                    </span>
                    <span className="text-gray-400 text-sm">puntos</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-blue-400" />
                    <span className="text-white font-semibold">{memberCount}/6</span>
                    <span className="text-gray-400 text-sm">miembros</span>
                  </div>
                </div>

                {/* Líder */}
                {clan.members && clan.members.length > 0 && (
                  <div className="flex items-center gap-2 text-sm">
                    <Crown className="w-4 h-4 text-yellow-400" />
                    <span className={THEME_CLASSES.TEXT_TERTIARY}>
                      Líder: <span className="text-white font-medium">
                        {clan.members.find((m) => m.role === "LIDER")?.user?.nickname}
                      </span>
                    </span>
                  </div>
                )}
              </div>

              {/* Botón de acción */}
              <div className="flex-shrink-0">
                {status === "authenticated" && (
                  <>
                    {isMember ? (
                      !isLeader && (
                        <Button
                          variant="danger"
                          icon={LogOut}
                          onClick={handleLeaveClan}
                          disabled={isProcessing}
                        >
                          Abandonar Clan
                        </Button>
                      )
                    ) : (
                      <Button
                        variant="primary"
                        icon={UserPlus}
                        onClick={handleJoinClan}
                        disabled={isProcessing || isFull}
                      >
                        {isFull ? "Clan Lleno" : "Solicitar Unirse"}
                      </Button>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex flex-wrap gap-2 mb-6">
            <button
              onClick={() => setActiveTab("wall")}
              className={cn(
                "px-4 py-2 rounded-lg font-medium transition-all",
                activeTab === "wall"
                  ? THEME_CLASSES.BUTTON_TAB_ACTIVE
                  : THEME_CLASSES.BUTTON_TAB_INACTIVE
              )}
            >
              <MessageSquare className="w-4 h-4 inline mr-2" />
              Muro
            </button>
            <button
              onClick={() => setActiveTab("members")}
              className={cn(
                "px-4 py-2 rounded-lg font-medium transition-all",
                activeTab === "members"
                  ? THEME_CLASSES.BUTTON_TAB_ACTIVE
                  : THEME_CLASSES.BUTTON_TAB_INACTIVE
              )}
            >
              <Users className="w-4 h-4 inline mr-2" />
              Miembros ({memberCount})
            </button>
            <button
              onClick={() => setActiveTab("activity")}
              className={cn(
                "px-4 py-2 rounded-lg font-medium transition-all",
                activeTab === "activity"
                  ? THEME_CLASSES.BUTTON_TAB_ACTIVE
                  : THEME_CLASSES.BUTTON_TAB_INACTIVE
              )}
            >
              <Trophy className="w-4 h-4 inline mr-2" />
              Actividad
            </button>
            {canManage && (
              <button
                onClick={() => setActiveTab("requests")}
                className={cn(
                  "px-4 py-2 rounded-lg font-medium transition-all",
                  activeTab === "requests"
                    ? THEME_CLASSES.BUTTON_TAB_ACTIVE
                    : THEME_CLASSES.BUTTON_TAB_INACTIVE
                )}
              >
                <UserPlus className="w-4 h-4 inline mr-2" />
                Solicitudes
                {joinRequests.length > 0 && (
                  <span className="ml-2 px-2 py-0.5 bg-red-500/20 border border-red-500/40 rounded-full text-xs">
                    {joinRequests.length}
                  </span>
                )}
              </button>
            )}
          </div>

          {/* Contenido de tabs */}
          {activeTab === "wall" && (
            <ClanWall
              clanId={clan.id}
              canPost={isMember}
              canDelete={canManage}
              currentUserId={session?.user?.id}
              onCreatePost={() => setShowPostModal(true)}
            />
          )}

          {activeTab === "members" && clan.members && (
            <ClanMemberList
              members={clan.members}
              canManage={isLeader}
              onRemoveMember={handleRemoveMember}
              currentUserId={session?.user?.id}
            />
          )}

          {activeTab === "activity" && <ClanActivityTimeline clanId={clan.id} limit={30} />}

          {activeTab === "requests" && canManage && (
            <div className="space-y-4">
              {joinRequests.length === 0 ? (
                <div className={cn(THEME_CLASSES.CARD_BASE, "p-8 text-center")}>
                  <UserPlus className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                  <p className={THEME_CLASSES.TEXT_TERTIARY}>No hay solicitudes pendientes</p>
                </div>
              ) : (
                joinRequests.map((request) => (
                  <ClanJoinRequestCard
                    key={request.id}
                    request={request}
                    onAccept={handleAcceptRequest}
                    onReject={handleRejectRequest}
                    isProcessing={isProcessing}
                  />
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Modal de crear post */}
      <Modal
        isOpen={showPostModal}
        onClose={() => setShowPostModal(false)}
        title="Nueva Publicación"
        maxWidth="lg"
      >
        <ClanPostForm
          clanId={clan.id}
          onSuccess={handlePostSuccess}
          onCancel={() => setShowPostModal(false)}
        />
      </Modal>
    </PageLayout>
  );
}

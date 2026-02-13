/**
 * Página de Clanes - Listado y ranking de clanes
 * 
 * Muestra todos los clanes aprobados ordenados por puntos
 * Permite crear solicitud de clan
 */

"use client";

import { useState, useEffect } from "react";
import { useSession } from "@/hooks/useSession";
import { PageLayout } from "@/components/layouts/PageLayout";
import { ClanCard } from "@/components/clans/ClanCard";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { ClanRequestForm } from "@/components/forms/ClanRequestForm";
import { LoadingState } from "@/components/ranking/LoadingState";
import { clanService } from "@/lib/services/clan.service";
import type { Clan } from "@/types/clan";
import { THEME_CLASSES, cn } from "@/lib/constants/theme";
import { Shield, Plus, Trophy, Users, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import SearchBar from "@/components/ui/SearchBar";

export default function ClansPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [clans, setClans] = useState<Clan[]>([]);
  const [filteredClans, setFilteredClans] = useState<Clan[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    loadClans();
  }, []);

  useEffect(() => {
    // Filtrar clanes por búsqueda
    if (!searchTerm.trim()) {
      setFilteredClans(clans);
      return;
    }
    const q = searchTerm.toLowerCase();
    setFilteredClans(
      clans.filter(
        (clan) =>
          clan.name.toLowerCase().includes(q) ||
          (clan.description || "").toLowerCase().includes(q)
      )
    );
  }, [searchTerm, clans]);

  const loadClans = async () => {
    try {
      setIsLoading(true);
      const data = await clanService.getClanRanking();
      setClans(data);
      setFilteredClans(data);
    } catch (err: any) {
      setError(err.message || "Error al cargar clanes");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateSuccess = () => {
    setShowCreateModal(false);
    // Mostrar mensaje de éxito
    alert("¡Solicitud de clan enviada! Un administrador la revisará pronto.");
    loadClans();
  };

  return (
    <PageLayout>
      <div className="min-h-screen py-20 px-4">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-block p-4 rounded-full bg-blue-500/10 border border-blue-500/30 mb-6">
              <Shield className="w-16 h-16 text-blue-400" />
            </div>
            <h1 className="text-5xl font-bold mb-4">
              <span className="bg-gradient-to-r from-blue-400 to-blue-600 text-transparent bg-clip-text">
                Clanes
              </span>
            </h1>
            <p className={cn("text-xl max-w-2xl mx-auto", THEME_CLASSES.TEXT_TERTIARY)}>
              Únete a un clan o crea el tuyo propio. Compite con tu equipo por la gloria.
            </p>
          </div>

          {/* Info y botón crear */}
          <div className="mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
            {/* Info */}
            <div className="flex-1 p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
              <div className="flex items-center gap-3 text-sm text-gray-300">
                <Users className="w-5 h-5 text-blue-400" />
                <div>
                  <p className="font-medium text-blue-300">Límite: 6 miembros por clan</p>
                  <p className="text-xs text-gray-400">Debes esperar 2 meses para abandonar un clan</p>
                </div>
              </div>
            </div>

            {/* Botón crear clan */}
            {status === "authenticated" && (
              <Button
                variant="primary"
                size="lg"
                icon={Plus}
                onClick={() => setShowCreateModal(true)}
              >
                Crear Clan
              </Button>
            )}
          </div>

          {/* Barra de búsqueda */}
          <div className="mb-8">
            <SearchBar
              placeholder="Buscar clanes por nombre o descripción..."
              value={searchTerm}
              onChange={setSearchTerm}
            />
          </div>

          {/* Loading state */}
          {isLoading && (
            <div className="text-center py-20">
              <LoadingState />
            </div>
          )}

          {/* Error state */}
          {error && (
            <div className="p-6 bg-red-500/10 border border-red-500/30 rounded-lg max-w-2xl mx-auto">
              <p className="text-red-400 text-center">{error}</p>
            </div>
          )}

          {/* Listado de clanes */}
          {!isLoading && !error && (
            <>
              {filteredClans.length === 0 ? (
                <div className={cn(THEME_CLASSES.CARD_BASE, "p-12 text-center")}>
                  <Shield className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <p className="text-xl font-semibold text-white mb-2">
                    {searchTerm ? "No se encontraron clanes" : "No hay clanes aún"}
                  </p>
                  <p className={THEME_CLASSES.TEXT_TERTIARY}>
                    {searchTerm
                      ? "Intenta con otros términos de búsqueda"
                      : "Sé el primero en crear un clan"}
                  </p>
                </div>
              ) : (
                <>
                  {/* Título con contador */}
                  <div className="flex items-center gap-3 mb-6">
                    <Trophy className="w-6 h-6 text-yellow-400" />
                    <h2 className="text-2xl font-bold text-white">
                      Ranking de Clanes
                      <span className="ml-3 text-lg text-gray-400 font-normal">
                        ({filteredClans.length} {filteredClans.length === 1 ? "clan" : "clanes"})
                      </span>
                    </h2>
                  </div>

                  {/* Grid de clanes */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredClans.map((clan, index) => (
                      <div key={clan.id} className="relative">
                        {/* Badge de top 3 */}
                        {index < 3 && !searchTerm && (
                          <div className="absolute -top-3 -right-3 z-10">
                            <div
                              className={cn(
                                "w-12 h-12 rounded-full flex items-center justify-center font-bold border-2",
                                index === 0 && "bg-yellow-500/20 border-yellow-500 text-yellow-400",
                                index === 1 && "bg-gray-400/20 border-gray-400 text-gray-300",
                                index === 2 && "bg-orange-500/20 border-orange-500 text-orange-400"
                              )}
                            >
                              {index === 0 && <Trophy className="w-6 h-6" />}
                              {index !== 0 && `#${index + 1}`}
                            </div>
                          </div>
                        )}
                        <ClanCard
                          clan={clan}
                          rank={!searchTerm ? index + 1 : undefined}
                          showStats={true}
                          onClick={() => router.push(`/clans/${clan.slug}`)}
                        />
                      </div>
                    ))}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>

      {/* Modal de crear clan */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Crear Nuevo Clan"
        maxWidth="lg"
      >
        <ClanRequestForm
          onSuccess={handleCreateSuccess}
          onCancel={() => setShowCreateModal(false)}
        />
      </Modal>
    </PageLayout>
  );
}

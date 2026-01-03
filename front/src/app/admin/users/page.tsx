"use client";

import { useEffect, useState } from "react";
import { Users, Search, Shield, Calendar, Edit2, Trash2, Mail } from "lucide-react";
import { userService, type User, type UserStats } from "@/lib/services/user.service";
import { UserPointsModal } from "@/components/admin/UserPointsModal";
import { Button } from "@/components/ui/Button";
import { notify } from "@/lib/services/notification.service";
import { formatEventDate } from "@/lib/utils/event-utils";

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [editingUser, setEditingUser] = useState<{ 
    id: number; 
    nickname: string; 
    points: number;
    eventPoints: number;
    customRankingPoints: number;
    bonusPoints: number;
  } | null>(null);

  useEffect(() => {
    loadData();
  }, [searchQuery]);

  const loadData = async () => {
    const token = localStorage.getItem("auth_token");
    if (!token) return;

    setIsLoading(true);
    try {
      const [statsData, usersData] = await Promise.all([
        userService.getUserStats(token),
        userService.getAllUsers(token, searchQuery, 1, 9999),
      ]);

      setStats(statsData);
      setUsers(usersData.users);
    } catch (error) {
      console.error("Error cargando datos:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteUser = async (userId: number, nickname: string) => {
    notify.confirm({
      title: "Eliminar usuario",
      message: `¿Estás seguro de eliminar al usuario "${nickname}"? Esta acción no se puede deshacer.`,
      confirmText: "Eliminar",
      onConfirm: async () => {
        const token = localStorage.getItem("auth_token");
        if (!token) return;

        try {
          await userService.deleteUser(userId, token);
          notify.success("Usuario eliminado correctamente");
          loadData();
        } catch (error) {
          console.error("Error al eliminar usuario:", error);
          notify.error("Error al eliminar usuario");
        }
      },
    });
  };

  const handleUpdatePoints = async (userId: number, bonusPoints: number) => {
    const token = localStorage.getItem("auth_token");
    if (!token) return;

    try {
      await userService.updateUserPoints(userId, bonusPoints, token);
      loadData();
    } catch (error) {
      console.error("Error actualizando puntos:", error);
      throw error;
    }
  };

  if (isLoading && !users.length) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="inline-block w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-gray-400">Cargando usuarios...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <Users className="w-8 h-8 text-blue-400" />
          Gestión de Usuarios
        </h1>
        <p className="text-gray-400">
          Administra usuarios, roles y puntos
        </p>
      </div>

      {/* Barra de búsqueda */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por nombre o email..."
            className="w-full bg-slate-900 text-white pl-10 pr-4 py-3 rounded-lg border border-blue-600/30 focus:border-blue-400 focus:outline-none transition-colors"
          />
        </div>
      </div>

      {/* Estadísticas */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-slate-900 border border-blue-600/30 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Total Usuarios</p>
                <p className="text-2xl font-bold text-white">{stats.totalUsers}</p>
              </div>
              <Users className="w-10 h-10 text-blue-400/50" />
            </div>
          </div>

          <div className="bg-slate-900 border border-blue-600/30 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Administradores</p>
                <p className="text-2xl font-bold text-white">{stats.totalAdmins}</p>
              </div>
              <Shield className="w-10 h-10 text-purple-400/50" />
            </div>
          </div>

          <div className="bg-slate-900 border border-blue-600/30 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Nuevos (7 días)</p>
                <p className="text-2xl font-bold text-white">{stats.newUsers}</p>
              </div>
              <Calendar className="w-10 h-10 text-green-400/50" />
            </div>
          </div>
        </div>
      )}

      {/* Tabla de usuarios */}
      <div className="bg-slate-900 border border-blue-600/30 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          {/* Header */}
          <div className="grid grid-cols-10 gap-4 px-6 py-4 bg-slate-800/50 border-b border-blue-600/20 text-sm font-semibold text-gray-300 min-w-[700px]">
          <div className="col-span-3">Usuario</div>
          <div className="col-span-4">Email</div>
          <div className="col-span-1">Puntos</div>
          <div className="col-span-2">Acciones</div>
        </div>

        {/* Filas */}
        <div className="divide-y divide-blue-600/10">
          {users.map((user) => (
            <div
              key={user.id}
              className="grid grid-cols-10 gap-4 px-6 py-4 hover:bg-slate-800/30 transition-colors min-w-[700px]"
            >
              {/* Usuario */}
              <div className="col-span-3 flex items-center gap-3">
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.nickname}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-semibold text-sm">
                    {user.nickname.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-white font-medium truncate">{user.nickname}</p>
                </div>
              </div>

              {/* Email */}
              <div className="col-span-4 flex items-center">
                <div className="flex items-center gap-2 text-gray-300 min-w-0">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <span className="truncate">{user.email}</span>
                </div>
              </div>

              {/* Puntos */}
              <div className="col-span-1 flex items-center">
                <span className="text-white font-semibold">{user.points}</span>
              </div>

              {/* Acciones */}
              <div className="col-span-2 flex items-center gap-2">
                <button
                  onClick={() => setEditingUser({ 
                    id: user.id, 
                    nickname: user.nickname, 
                    points: user.points,
                    eventPoints: user.eventPoints,
                    customRankingPoints: user.customRankingPoints,
                    bonusPoints: user.bonusPoints
                  })}
                  className="p-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 rounded-lg transition-colors"
                  title="Modificar puntos bonus"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDeleteUser(user.id, user.nickname)}
                  className="p-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-lg transition-colors"
                  title="Eliminar usuario"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
        </div>
      </div>
      
      {/* Modal de puntos */}
      <UserPointsModal
        isOpen={editingUser !== null}
        onClose={() => setEditingUser(null)}
        user={editingUser}
        onSave={handleUpdatePoints}
      />
    </div>
  );
}

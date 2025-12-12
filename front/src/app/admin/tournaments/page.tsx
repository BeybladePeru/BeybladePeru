"use client";

import { useState } from "react";
import { Trophy, Plus, Search, Calendar, Users, MapPin } from "lucide-react";

export default function TournamentsPage() {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <Trophy className="w-8 h-8 text-blue-400" />
          Gestión de Torneos
        </h1>
        <p className="text-gray-400">
          Administra torneos, resultados y estadísticas
        </p>
      </div>

      {/* Barra de acciones */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        {/* Buscador */}
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar torneos..."
            className="w-full bg-slate-900 text-white pl-10 pr-4 py-3 rounded-lg border border-blue-600/30 focus:border-blue-400 focus:outline-none transition-colors"
          />
        </div>

        {/* Botón crear torneo */}
        <button className="bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors font-medium">
          <Plus className="w-5 h-5" />
          Crear Torneo
        </button>
      </div>

      {/* Lista de torneos (placeholder) */}
      <div className="grid gap-4">
        {/* Card de ejemplo */}
        <div className="bg-slate-900 border border-blue-600/30 rounded-lg p-6 hover:border-blue-400/50 transition-colors">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="text-xl font-semibold text-white mb-2">
                Torneo Nacional Beyblade X 2025
              </h3>
              <div className="flex flex-wrap gap-4 text-sm text-gray-400">
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  15 Enero 2025
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  Lima, Perú
                </span>
                <span className="flex items-center gap-1">
                  <Users className="w-4 h-4" />
                  32 participantes
                </span>
              </div>
            </div>
            <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-sm font-medium">
              Activo
            </span>
          </div>

          <div className="flex gap-2">
            <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors text-sm font-medium">
              Ver Detalles
            </button>
            <button className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-gray-300 rounded transition-colors text-sm font-medium">
              Editar
            </button>
            <button className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-gray-300 rounded transition-colors text-sm font-medium">
              Resultados
            </button>
          </div>
        </div>

        {/* Mensaje de próximamente */}
        <div className="bg-slate-900/50 border border-blue-600/20 rounded-lg p-8 text-center">
          <Trophy className="w-16 h-16 text-blue-400/50 mx-auto mb-4" />
          <p className="text-gray-400 mb-2">
            Sistema de gestión de torneos en desarrollo
          </p>
          <p className="text-gray-500 text-sm">
            Próximamente: crear, editar y gestionar torneos completos
          </p>
        </div>
      </div>
    </div>
  );
}

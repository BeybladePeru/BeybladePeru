"use client";

import { useState } from "react";
import { Users, Search, Shield, Mail, Calendar, Filter } from "lucide-react";

export default function UsersPage() {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <Users className="w-8 h-8 text-blue-400" />
          Gestión de Usuarios
        </h1>
        <p className="text-gray-400">
          Administra usuarios, roles y permisos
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
            placeholder="Buscar usuarios por nombre, email o ID..."
            className="w-full bg-slate-900 text-white pl-10 pr-4 py-3 rounded-lg border border-blue-600/30 focus:border-blue-400 focus:outline-none transition-colors"
          />
        </div>

        {/* Filtros */}
        <button className="bg-slate-900 text-gray-300 hover:text-white px-6 py-3 rounded-lg border border-blue-600/30 hover:border-blue-400 flex items-center gap-2 transition-colors font-medium">
          <Filter className="w-5 h-5" />
          Filtros
        </button>
      </div>

      {/* Estadísticas rápidas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-slate-900 border border-blue-600/30 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm mb-1">Total Usuarios</p>
              <p className="text-2xl font-bold text-white">248</p>
            </div>
            <Users className="w-10 h-10 text-blue-400/50" />
          </div>
        </div>

        <div className="bg-slate-900 border border-blue-600/30 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm mb-1">Verificados</p>
              <p className="text-2xl font-bold text-white">195</p>
            </div>
            <Shield className="w-10 h-10 text-green-400/50" />
          </div>
        </div>

        <div className="bg-slate-900 border border-blue-600/30 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm mb-1">Nuevos (7 días)</p>
              <p className="text-2xl font-bold text-white">12</p>
            </div>
            <Calendar className="w-10 h-10 text-purple-400/50" />
          </div>
        </div>
      </div>

      {/* Tabla de usuarios */}
      <div className="bg-slate-900 border border-blue-600/30 rounded-lg overflow-hidden">
        {/* Header de tabla */}
        <div className="grid grid-cols-12 gap-4 px-6 py-4 bg-slate-800/50 border-b border-blue-600/20 text-sm font-semibold text-gray-300">
          <div className="col-span-3">Usuario</div>
          <div className="col-span-3">Email</div>
          <div className="col-span-2">Rol</div>
          <div className="col-span-2">Estado</div>
          <div className="col-span-2">Acciones</div>
        </div>

        {/* Filas de ejemplo */}
        <div className="divide-y divide-blue-600/10">
          {/* Usuario 1 */}
          <div className="grid grid-cols-12 gap-4 px-6 py-4 hover:bg-slate-800/30 transition-colors">
            <div className="col-span-3 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-semibold text-sm">
                JD
              </div>
              <div>
                <p className="text-white font-medium">johndoe123</p>
                <p className="text-gray-400 text-xs">ID: #BPR001</p>
              </div>
            </div>
            <div className="col-span-3 flex items-center">
              <div className="flex items-center gap-2 text-gray-300">
                <Mail className="w-4 h-4 text-gray-400" />
                <span className="text-sm">john@example.com</span>
              </div>
            </div>
            <div className="col-span-2 flex items-center">
              <span className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-xs font-medium">
                ADMIN
              </span>
            </div>
            <div className="col-span-2 flex items-center">
              <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-xs font-medium flex items-center gap-1">
                <Shield className="w-3 h-3" />
                Verificado
              </span>
            </div>
            <div className="col-span-2 flex items-center gap-2">
              <button className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-gray-300 rounded text-xs transition-colors">
                Ver
              </button>
              <button className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-gray-300 rounded text-xs transition-colors">
                Editar
              </button>
            </div>
          </div>

          {/* Usuario 2 */}
          <div className="grid grid-cols-12 gap-4 px-6 py-4 hover:bg-slate-800/30 transition-colors">
            <div className="col-span-3 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white font-semibold text-sm">
                MS
              </div>
              <div>
                <p className="text-white font-medium">mariasilva</p>
                <p className="text-gray-400 text-xs">ID: #BPR002</p>
              </div>
            </div>
            <div className="col-span-3 flex items-center">
              <div className="flex items-center gap-2 text-gray-300">
                <Mail className="w-4 h-4 text-gray-400" />
                <span className="text-sm">maria@example.com</span>
              </div>
            </div>
            <div className="col-span-2 flex items-center">
              <span className="px-3 py-1 bg-gray-500/20 text-gray-400 rounded-full text-xs font-medium">
                USER
              </span>
            </div>
            <div className="col-span-2 flex items-center">
              <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-xs font-medium flex items-center gap-1">
                <Shield className="w-3 h-3" />
                Verificado
              </span>
            </div>
            <div className="col-span-2 flex items-center gap-2">
              <button className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-gray-300 rounded text-xs transition-colors">
                Ver
              </button>
              <button className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-gray-300 rounded text-xs transition-colors">
                Editar
              </button>
            </div>
          </div>
        </div>

        {/* Footer de tabla */}
        <div className="px-6 py-4 bg-slate-800/50 border-t border-blue-600/20 flex items-center justify-between text-sm text-gray-400">
          <span>Mostrando 2 de 248 usuarios</span>
          <div className="flex gap-2">
            <button className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-gray-300 rounded transition-colors disabled:opacity-50" disabled>
              Anterior
            </button>
            <button className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-gray-300 rounded transition-colors">
              Siguiente
            </button>
          </div>
        </div>
      </div>

      {/* Mensaje informativo */}
      <div className="mt-6 bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
        <p className="text-blue-400 text-sm">
          💡 <strong>Próximamente:</strong> Funcionalidad completa de gestión de usuarios, edición de roles y permisos avanzados.
        </p>
      </div>
    </div>
  );
}

/**
 * Componente reutilizable para buscar y seleccionar usuarios
 * Principio: Single Responsibility - Solo se encarga de la búsqueda y selección
 */

import { useState } from "react";
import { Search } from "lucide-react";
import { userService } from "@/lib/services/user.service";

interface User {
  id: string;
  nickname: string;
  profileImage: string | null;
  email?: string;
}

interface UserSearchSelectorProps {
  onSelect: (user: User) => void;
  selectedUser: User | null;
  placeholder?: string;
  label?: string;
  showEmail?: boolean;
}

export function UserSearchSelector({
  onSelect,
  selectedUser,
  placeholder = "Buscar usuario por nickname...",
  label = "Buscar Usuario",
  showEmail = false,
}: UserSearchSelectorProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const searchUsers = async (query: string) => {
    const token = localStorage.getItem("auth_token");
    if (!token || query.length < 2) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const data = await userService.searchUsers(query, token);
      setSearchResults(data || []);
    } catch (error) {
      console.error("Error buscando usuarios:", error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelect = (user: User) => {
    onSelect(user);
    setSearchResults([]);
    setSearchQuery(user.nickname);
  };

  const handleClear = () => {
    setSearchQuery("");
    setSearchResults([]);
  };

  return (
    <div>
      <label className="block text-sm font-medium text-gray-300 mb-2">
        {label}
      </label>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            searchUsers(e.target.value);
          }}
          placeholder={placeholder}
          className="w-full bg-slate-800 text-white pl-10 pr-4 py-3 rounded-lg border border-blue-600/30 focus:border-blue-400 focus:outline-none transition-colors"
        />
        {isSearching && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}
      </div>

      {/* Resultados de búsqueda */}
      {searchResults.length > 0 && (
        <div className="mt-2 bg-slate-800 border border-blue-600/30 rounded-lg max-h-48 overflow-y-auto">
          {searchResults.map((user) => (
            <button
              key={user.id}
              onClick={() => handleSelect(user)}
              className="w-full px-3 py-2 text-left hover:bg-slate-700 transition-colors flex items-center gap-3 text-white border-b border-blue-600/20 last:border-0"
            >
              {user.profileImage ? (
                <img
                  src={user.profileImage}
                  alt={user.nickname}
                  className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                  {user.nickname.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{user.nickname}</p>
                {showEmail && user.email && (
                  <p className="text-xs text-gray-400 truncate">{user.email}</p>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Usuario seleccionado */}
      {selectedUser && (
        <div className="mt-3 bg-blue-500/10 border border-blue-500/30 rounded-lg p-3 flex items-center gap-3">
          {selectedUser.profileImage ? (
            <img
              src={selectedUser.profileImage}
              alt={selectedUser.nickname}
              className="w-10 h-10 rounded-full object-cover"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-bold">
              {selectedUser.nickname.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="flex-1">
            <p className="font-medium text-white">{selectedUser.nickname}</p>
            {showEmail && selectedUser.email && (
              <p className="text-sm text-gray-400">{selectedUser.email}</p>
            )}
          </div>
          <button
            onClick={handleClear}
            className="text-gray-400 hover:text-white transition-colors"
          >
            Cambiar
          </button>
        </div>
      )}
    </div>
  );
}

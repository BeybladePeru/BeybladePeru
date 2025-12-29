import { Mail, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-black/80 border-t border-blue-600/20 py-12">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-white rounded p-1 flex items-center justify-center">
                <img
                  src="/oficial.svg"
                  alt="Logo Beyblade Peru"
                  className="w-30 h-30 object-contain"
                />
              </div>
              <span className="text-white text-xl font-semibold">
                Federación Peruana de Beyblade
              </span>
            </div>
            <p className="text-gray-400">
              La plataforma definitiva para jugadores de beyblade en Perú
            </p>
          </div>

          <div>
            <h4 className="text-white text-lg font-semibold mb-4">Contacto</h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-gray-400">
                <Mail className="w-4 h-4 text-blue-400" />
                contacto@federacionperuanadebeyblade.com
              </li>
              <li className="flex items-center gap-2 text-gray-400">
                <MapPin className="w-4 h-4 text-blue-400" />
                Lima, Perú
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-8 text-center text-gray-400">
          <p>&copy; 2025 Federación Peruana de Beyblade. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
}

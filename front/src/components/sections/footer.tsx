import { Mail, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-black/80 border-t border-blue-600/20 py-12">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-4 gap-8 mb-8">
          <div>
            <div className="max-w-7xl mx-auto">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-white rounded p-1 flex items-center justify-center">
                <img 
                  src="/oficial.svg" 
                  alt="Logo Beyblade Peru" 
                  className="w-30 h-30 object-contain"
                />
              </div>
              </div>
              <span className="text-white text-xl font-semibold">
                Federación Peruana de Beyblade
              </span>
            </div>
            <p className="text-gray-400">
              La plataforma definitiva para jugadores de beyblade en perú
            </p>
          </div>

          <div>
            <h4 className="text-white text-lg font-semibold mb-4">
              Enlaces Rápidos
            </h4>
            <ul className="space-y-2">
              <li>
                <a
                  href="#events"
                  className="text-gray-400 hover:text-blue-400 transition-colors"
                >
                  Eventos
                </a>
              </li>
              <li>
                <a
                  href="#community"
                  className="text-gray-400 hover:text-blue-400 transition-colors"
                >
                  Comunidad
                </a>
              </li>
              <li>
                <a
                  href="#rankings"
                  className="text-gray-400 hover:text-blue-400 transition-colors"
                >
                  Rankings
                </a>
              </li>
              <li>
                <a
                  href="#rules"
                  className="text-gray-400 hover:text-blue-400 transition-colors"
                >
                  Reglas
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-white text-lg font-semibold mb-4">Recursos</h4>
            <ul className="space-y-2">
              <li>
                <a
                  href="#guides"
                  className="text-gray-400 hover:text-blue-400 transition-colors"
                >
                  Guía para Principiantes
                </a>
              </li>
              <li>
                <a
                  href="#combos"
                  className="text-gray-400 hover:text-blue-400 transition-colors"
                >
                  Mejores Combos
                </a>
              </li>
              <li>
                <a
                  href="#parts"
                  className="text-gray-400 hover:text-blue-400 transition-colors"
                >
                  Base de Datos de Piezas
                </a>
              </li>
              <li>
                <a
                  href="#faq"
                  className="text-gray-400 hover:text-blue-400 transition-colors"
                >
                  Preguntas Frecuentes
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-white text-lg font-semibold mb-4">Contacto</h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-gray-400">
                <Mail className="w-4 h-4 text-blue-400" />
                info@beybladeperu.com
              </li>
              <li className="flex items-center gap-2 text-gray-400">
                <MapPin className="w-4 h-4 text-blue-400" />
                Lima, Perú
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-8 text-center text-gray-400">
          <p>&copy; 2025 Beyblade Peru. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
}

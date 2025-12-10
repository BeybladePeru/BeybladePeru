import { Calendar, MapPin, Users, Trophy } from "lucide-react";
import { tournaments } from "@/lib/data/tournaments";

export function Tournaments() {
  return (
    <section id="tournaments" className="container mx-auto px-4 py-20">
      <div className="text-center mb-12">
        <h2 className="text-white text-4xl font-bold mb-4">Próximos Torneos</h2>
        <p className="text-gray-300 text-lg">
          Compite por gloria y premios increíbles
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
        {tournaments.map((tournament) => (
          <div
            key={tournament.id}
            className="bg-slate-900/50 backdrop-blur-sm border border-blue-600/20 rounded-sm p-6 hover:border-blue-400/40 transition-all hover:transform hover:scale-105"
          >
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-white text-xl font-semibold">
                {tournament.name}
              </h3>
              <span
                className={`px-3 py-1 text-sm rounded-sm ${
                  tournament.status === "Inscripciones Abiertas"
                    ? "bg-blue-600/20 text-blue-300"
                    : "bg-blue-500/20 text-blue-300"
                }`}
              >
                {tournament.status}
              </span>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2 text-gray-300">
                <Calendar className="w-4 h-4 text-blue-400" />
                <span>{tournament.date}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-300">
                <MapPin className="w-4 h-4 text-blue-400" />
                <span>{tournament.location}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-300">
                <Users className="w-4 h-4 text-blue-400" />
                <span>{tournament.participants} Jugadores</span>
              </div>
              <div className="flex items-center gap-2 text-gray-300">
                <Trophy className="w-4 h-4 text-blue-400" />
                <span>{tournament.prize} Premio Total</span>
              </div>
            </div>

            <button className="w-full mt-6 bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white py-2 rounded transition-colors">
              Inscribirse Ahora
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

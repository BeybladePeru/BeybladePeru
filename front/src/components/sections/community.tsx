import { TrendingUp } from "lucide-react";
import { socialPlatforms, recentActivity } from "@/lib/data/community";

export function Community() {
  return (
    <section id="community" className="container mx-auto px-4 py-20">
      <div className="text-center mb-12">
        <h2 className="text-white text-4xl font-bold mb-4">
          Únete a la Comunidad
        </h2>
        <p className="text-gray-300 text-lg">
          Conéctate con bladers de todo el mundo
        </p>
      </div>

      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          {socialPlatforms.map((platform) => {
            const Icon = platform.icon;
            return (
              <div
                key={platform.name}
                className="bg-slate-900/50 backdrop-blur-sm border border-blue-600/20 rounded-sm p-6 hover:border-blue-400/40 transition-all"
              >
                <div
                  className={`${platform.color} w-12 h-12 rounded flex items-center justify-center mb-4 transition-colors`}
                >
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-white text-xl font-semibold mb-2">
                  {platform.name}
                </h3>
                <p className="text-blue-400 font-semibold mb-2">
                  {platform.members} miembros
                </p>
                <p className="text-gray-400 text-sm">{platform.description}</p>
              </div>
            );
          })}
        </div>

        <div className="bg-slate-900/50 backdrop-blur-sm border border-blue-600/20 rounded-sm p-6">
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp className="w-5 h-5 text-blue-400" />
            <h3 className="text-white text-xl font-semibold">
              Actividad Reciente
            </h3>
          </div>
          <div className="space-y-4">
            {recentActivity.map((activity, index) => (
              <div
                key={index}
                className="flex items-start gap-3 pb-4 border-b border-slate-700 last:border-0"
              >
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-700 rounded flex items-center justify-center text-white font-semibold flex-shrink-0">
                  {activity.user[0]}
                </div>
                <div className="flex-1">
                  <p className="text-gray-300">
                    <span className="text-blue-400 font-semibold">
                      {activity.user}
                    </span>{" "}
                    {activity.action}
                  </p>
                  <p className="text-gray-500 text-sm">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

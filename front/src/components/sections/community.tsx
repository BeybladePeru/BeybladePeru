import {
  TrendingUp,
  ExternalLink,
  Instagram as InstagramIcon,
  Music as TiktokIcon,
  Facebook as FacebookIcon,
  MessageCircle as MessageCircleIcon,
} from "lucide-react";
import { socialPlatforms, collaborators } from "@/lib/data/community";

export function Community() {
  return (
    <section id="community" className="container mx-auto px-4 py-12 md:py-20">
      <div className="text-center mb-8 md:mb-12">
        <h2 className="text-white text-2xl md:text-4xl font-bold mb-4">Únete a nosotros</h2>
        <p className="text-gray-300 text-base md:text-lg">Conéctate con bladers de todo el mundo</p>
      </div>

      <div className="max-w-7xl mx-auto">
        <div className="flex justify-center mb-6 md:mb-8">
          <div className="bg-white rounded p-1 flex items-center justify-center">
            <img
              src="/oficial.svg"
              alt="Logo Beyblade Peru"
              className="w-48 h-48 md:w-80 md:h-80 object-contain"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
          {socialPlatforms.map((platform) => {
            const Icon = platform.icon;
            return (
              <a
                key={platform.name}
                href={platform.url || "#"}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
              >
                <div className="bg-slate-900/50 backdrop-blur-sm border border-blue-600/20 rounded-sm p-6 hover:border-blue-400/40 transition-all">
                  <div className="bg-gradient-to-br from-blue-500 to-blue-700 w-12 h-12 rounded flex items-center justify-center mb-4 transition-colors">
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-white text-xl font-semibold mb-2">{platform.name}</h3>
                  <p className="text-gray-400 text-sm">{platform.description}</p>
                </div>
              </a>
            );
          })}
        </div>

        <div className="text-center mb-6 md:mb-8">
          <h3 className="text-white text-xl md:text-3xl font-bold mb-2">Colaboradores</h3>
          <p className="text-gray-300 text-base md:text-lg">Esto es posible gracias a ellos</p>
        </div>

        {(() => {
          const cols = 4;
          const remainder = collaborators.length % cols;
          const mainCount = collaborators.length - remainder;
          return (
            <>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                {collaborators.slice(0, mainCount).map((c) => {
                  const Icon =
                    c.platform === "instagram"
                      ? InstagramIcon
                      : c.platform === "facebook"
                      ? FacebookIcon
                      : c.platform === "whatsapp"
                      ? MessageCircleIcon
                      : TiktokIcon;
                  return (
                    <a
                      key={c.name}
                      href={c.profileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block"
                    >
                      <div className="w-full bg-slate-900/50 backdrop-blur-sm border border-blue-600/20 rounded-sm p-6 text-center hover:border-blue-400/40 transition-all flex flex-col h-full justify-between">
                        <img
                          src={c.photoUrl}
                          alt={c.name}
                          className="w-28 h-28 rounded-full object-cover mx-auto mb-3 border-2 border-blue-600"
                        />
                        <div className="text-white font-semibold">{c.name}</div>
                        <div className="mt-2 flex items-center justify-center">
                          <div className="bg-gradient-to-br from-blue-500 to-blue-700 w-10 h-10 rounded flex items-center justify-center">
                            <Icon className="w-5 h-5 text-white" />
                          </div>
                        </div>
                      </div>
                    </a>
                  );
                })}
              </div>
              {remainder > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-12">
                    {(() => {
                      const leftBlanks = Math.floor((cols - remainder) / 2);
                      const rightBlanks = cols - remainder - leftBlanks;
                      const left = Array.from({ length: leftBlanks });
                      const right = Array.from({ length: rightBlanks });
                      return (
                        <>
                          {left.map((_, i) => (
                            <div key={`lb-${i}`} />
                          ))}
                          {collaborators.slice(mainCount).map((c) => {
                            const Icon =
                              c.platform === "instagram"
                                ? InstagramIcon
                                : c.platform === "facebook"
                                ? FacebookIcon
                                : c.platform === "whatsapp"
                                ? MessageCircleIcon
                                : TiktokIcon;
                            return (
                              <a
                                key={c.name}
                                href={c.profileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block"
                              >
                                <div className="w-full bg-slate-900/50 backdrop-blur-sm border border-blue-600/20 rounded-sm p-6 text-center hover:border-blue-400/40 transition-all flex flex-col h-full justify-between">
                                  <img
                                    src={c.photoUrl}
                                    alt={c.name}
                                    className="w-28 h-28 rounded-full object-cover mx-auto mb-3 border-2 border-blue-600"
                                  />
                                  <div className="text-white font-semibold">{c.name}</div>
                                  <div className="mt-2 flex items-center justify-center">
                                    <div className="bg-gradient-to-br from-blue-500 to-blue-700 w-10 h-10 rounded flex items-center justify-center">
                                      <Icon className="w-5 h-5 text-white" />
                                    </div>
                                  </div>
                                </div>
                              </a>
                            );
                          })}
                          {right.map((_, i) => (
                            <div key={`rb-${i}`} />
                          ))}
                        </>
                      );
                    })()}
                  </div>
              )}
            </>
          );
        })()}
      </div>
    </section>
  );
}

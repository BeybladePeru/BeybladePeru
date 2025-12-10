"use client";

import { Zap } from "lucide-react";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { heroStats } from "@/lib/data/hero";
import { PrizeFlyers } from "@/components/sections/prize-flyers";

interface HeroProps {
  onLoginClick: () => void;
}

export function Hero({ onLoginClick }: HeroProps) {
  return (
    <section className="relative">
      {/* Hero Image */}
      <div className="relative h-96 overflow-hidden">
        <ImageWithFallback
          src="https://preview.redd.it/beyblade-metal-fusion-main-cast-beys-v0-5g94vrv4n9re1.jpeg?auto=webp&s=f9e48f378e83ca33db2d387fa4f3adfd5d2ad898"
          alt="Beyblade Battle Arena"
          className="w-full h-full object-cover"
        />
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black"></div>

        {/* Hero Content */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center max-w-4xl mx-auto px-4">
            <div className="grid md:grid-cols-3 gap-6 max-w-3xl mx-auto mb-12">
              {heroStats.map((stat, index) => (
                <div
                  key={index}
                  className="bg-black/40 backdrop-blur-sm border border-blue-500/30 p-6 rounded-sm"
                >
                  <div className="text-blue-400 text-3xl font-bold mb-2">
                    {stat.value}
                  </div>
                  <p className="text-gray-300 font-semibold mb-2">
                    {stat.label}
                  </p>
                  <p className="text-gray-500 text-sm">{stat.description}</p>
                </div>
              ))}
            </div>

            <button
              onClick={onLoginClick}
              className="inline-flex items-center gap-2 bg-blue-500/20 border border-blue-400/30 px-6 py-3 backdrop-blur-sm hover:bg-blue-500/30 transition-all rounded-sm"
            >
              <Zap className="w-4 h-4 text-blue-400" />
              <span className="text-blue-300">
                Únete a la Comunidad Definitiva de Beyblade
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Próximos Premios Section */}
      <PrizeFlyers />
    </section>
  );
}

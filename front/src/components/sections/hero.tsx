"use client";

import { Zap } from "lucide-react";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { heroStats } from "@/lib/data/hero";
import { LatestNews } from "@/components/sections/latest-news";

interface HeroProps {
  onLoginClick: () => void;
}

export function Hero({ onLoginClick }: HeroProps) {
  return (
    <section className="relative">
      {/* Hero Image */}
      <div className="relative min-h-[500px] md:h-96 overflow-hidden">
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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 max-w-3xl mx-auto mb-8 md:mb-12">
              {heroStats.map((stat, index) => (
                <div
                  key={index}
                  className="px-6 py-6 backdrop-blur-sm hover:bg-blue-500/30 transition-all rounded-sm flex items-center justify-center bg-blue-500/20 border border-blue-400/30"
                >
                  <p className="text-blue-300 text-lg md:text-xl font-semibold text-center">
                    {stat.description}
                  </p>
                </div>
              ))}
            </div>

            <button
              onClick={onLoginClick}
              className="inline-flex items-center gap-2 bg-blue-500/20 border border-blue-400/30 px-4 md:px-6 py-2 md:py-3 backdrop-blur-sm hover:bg-blue-500/30 transition-all rounded-sm text-sm md:text-base"
            >
              <Zap className="w-4 h-4 text-blue-400" />
              <span className="text-blue-300">
                <span className="hidden md:inline">Únete a la Comunidad Definitiva de Beyblade</span>
                <span className="md:hidden">Únete a la Comunidad</span>
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Últimas Noticias Section */}
      <LatestNews />
    </section>
  );
}

"use client";

import { Zap, ArrowLeft, Target, Clock, Crosshair, Flame, Circle } from "lucide-react";
import Link from "next/link";
import { Header } from "@/components/sections/header";
import { Footer } from "@/components/sections/footer";

export default function FullAttackPage() {
  return (
    <>
      <Header />
    <div className="min-h-screen bg-gradient-to-b from-black via-orange-950 to-black">
      {/* Header */}
      <section className="relative py-16 md:py-24">
        <div className="container mx-auto px-4">
          <Link
            href="/reglamento"
            className="inline-flex items-center gap-2 text-gray-400 hover:text-orange-400 transition-colors mb-8"
          >
            <ArrowLeft className="w-5 h-5" />
            Volver al Reglamento
          </Link>
          
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-3 mb-6">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-orange-500 to-orange-700 flex items-center justify-center animate-pulse">
                <Zap className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-4xl md:text-6xl font-bold text-white">
                Formato Full Attack
              </h1>
            </div>
            <p className="text-xl md:text-2xl text-orange-300 font-semibold">
              Agresividad, velocidad y control ofensivo
            </p>
          </div>
        </div>
      </section>

      {/* Contenido Principal */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto space-y-8">
            
            {/* Qué es */}
            <div className="bg-slate-900 border border-orange-600/30 rounded-lg p-6 md:p-8">
              <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
                <div className="w-1 h-8 bg-orange-500 rounded-full"></div>
                ¿Qué es el formato Full Attack?
              </h2>
              <div className="space-y-4 text-gray-300 text-lg">
                <p>
                  El formato <span className="text-orange-400 font-semibold">Full Attack</span> es una modalidad de juego enfocada en la <span className="text-orange-400 font-semibold">agresividad</span>, la <span className="text-orange-400 font-semibold">velocidad</span> y el <span className="text-orange-400 font-semibold">control ofensivo</span> dentro del estadio. En este formato, se priorizan los enfrentamientos dinámicos, donde cada lanzamiento busca el <span className="text-white font-semibold">contacto directo</span>, los <span className="text-white font-semibold">knockouts</span> y los <span className="text-white font-semibold">finales rápidos</span>.
                </p>
                <p>
                  A diferencia de otros formatos más defensivos o estratégicos, el Full Attack premia la <span className="text-orange-400 font-semibold">iniciativa del blader</span>, la precisión del lanzamiento y la capacidad de leer al oponente en tiempo real.
                </p>
              </div>
            </div>

            {/* Objetivos */}
            <div className="bg-slate-900 border border-orange-600/30 rounded-lg p-6 md:p-8">
              <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
                <div className="w-1 h-8 bg-red-500 rounded-full"></div>
                Objetivo del formato
              </h2>
              <div className="grid gap-4">
                <div className="flex items-start gap-3 bg-orange-500/10 border border-orange-500/30 rounded-lg p-4">
                  <Flame className="w-6 h-6 text-orange-400 flex-shrink-0 mt-1" />
                  <div>
                    <p className="text-white font-semibold mb-1">Juego rápido e intenso</p>
                    <p className="text-gray-400">Incentivar un estilo de juego <span className="text-orange-400 font-semibold">rápido e intenso</span></p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 bg-red-500/10 border border-red-500/30 rounded-lg p-4">
                  <Clock className="w-6 h-6 text-red-400 flex-shrink-0 mt-1" />
                  <div>
                    <p className="text-white font-semibold mb-1">Sin batallas pasivas</p>
                    <p className="text-gray-400">Reducir batallas pasivas o de espera</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
                  <Crosshair className="w-6 h-6 text-yellow-400 flex-shrink-0 mt-1" />
                  <div>
                    <p className="text-white font-semibold mb-1">Habilidad mecánica</p>
                    <p className="text-gray-400">Destacar la <span className="text-yellow-400 font-semibold">habilidad mecánica y reflejos</span> del jugador</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 bg-purple-500/10 border border-purple-500/30 rounded-lg p-4">
                  <Target className="w-6 h-6 text-purple-400 flex-shrink-0 mt-1" />
                  <div>
                    <p className="text-white font-semibold mb-1">Combates espectaculares</p>
                    <p className="text-gray-400">Ofrecer combates espectaculares para jugadores y espectadores</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Estrategia */}
            <div className="bg-gradient-to-br from-orange-500/20 to-red-500/20 border border-orange-500/40 rounded-lg p-6 md:p-8">
              <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                <Zap className="w-7 h-7 text-orange-400" />
                Adaptación y estrategia
              </h2>
              <p className="text-gray-300 text-lg mb-4">
                En el formato Full Attack, los bladers deben adaptar sus builds y lanzamientos para maximizar el <span className="text-orange-400 font-semibold">impacto</span>, la <span className="text-orange-400 font-semibold">velocidad</span> y el <span className="text-orange-400 font-semibold">control</span> del Beyblade desde el primer segundo de la batalla.
              </p>
              <p className="text-gray-300 text-lg">
                Este formato está pensado para quienes disfrutan de la <span className="text-white font-semibold">acción constante</span>, el <span className="text-white font-semibold">riesgo</span> y la <span className="text-white font-semibold">emoción</span> en cada ronda.
              </p>
            </div>

            {/* Filosofía */}
            <div className="bg-gradient-to-r from-orange-500/10 to-red-500/10 border border-orange-500/30 rounded-lg p-6 md:p-8">
              <h2 className="text-2xl font-bold text-white mb-4 text-center">La esencia del Full Attack</h2>
              <div className="space-y-6">
                <p className="text-xl text-white font-semibold text-center p-4 bg-orange-500/20 rounded-lg border border-orange-500/40">
                  El Full Attack no es solo fuerza:<br />
                  es <span className="text-orange-400">timing, precisión y decisión</span>.
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                  <div className="text-center p-4 bg-slate-900/50 rounded-lg">
                    <div className="flex items-center justify-center mb-2">
                      <Zap className="w-12 h-12 text-orange-400" />
                    </div>
                    <p className="text-white font-semibold">Timing</p>
                    <p className="text-gray-400 text-sm">Momento perfecto</p>
                  </div>
                  <div className="text-center p-4 bg-slate-900/50 rounded-lg">
                    <div className="flex items-center justify-center mb-2">
                      <Target className="w-12 h-12 text-red-400" />
                    </div>
                    <p className="text-white font-semibold">Precisión</p>
                    <p className="text-gray-400 text-sm">Lanzamiento exacto</p>
                  </div>
                  <div className="text-center p-4 bg-slate-900/50 rounded-lg">
                    <div className="flex items-center justify-center mb-2">
                      <Circle className="w-12 h-12 text-yellow-400 fill-yellow-400" />
                    </div>
                    <p className="text-white font-semibold">Decisión</p>
                    <p className="text-gray-400 text-sm">Acción inmediata</p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>
    </div>
    <Footer />
    </>
  );
}

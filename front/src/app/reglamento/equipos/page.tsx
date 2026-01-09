"use client";

import { Users, ArrowLeft, CheckCircle, Trophy } from "lucide-react";
import Link from "next/link";
import { Header } from "@/components/sections/header";
import { Footer } from "@/components/sections/footer";

export default function EquiposPage() {
  return (
    <>
      <Header />
    <div className="min-h-screen bg-gradient-to-b from-black via-purple-950 to-black">
      {/* Header */}
      <section className="relative py-16 md:py-24">
        <div className="container mx-auto px-4">
          <Link
            href="/reglamento"
            className="inline-flex items-center gap-2 text-gray-400 hover:text-purple-400 transition-colors mb-8"
          >
            <ArrowLeft className="w-5 h-5" />
            Volver al Reglamento
          </Link>
          
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-3 mb-6">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center">
                <Users className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-4xl md:text-6xl font-bold text-white">
                Formato Equipos
              </h1>
            </div>
            <p className="text-xl md:text-2xl text-purple-300 font-semibold">
              Coordinación, estrategia grupal y trabajo en equipo
            </p>
          </div>
        </div>
      </section>

      {/* Contenido Principal */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto space-y-8">
            
            {/* Qué es */}
            <div className="bg-slate-900 border border-purple-600/30 rounded-lg p-6 md:p-8">
              <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
                <div className="w-1 h-8 bg-purple-500 rounded-full"></div>
                ¿Qué es el formato Equipos?
              </h2>
              <div className="space-y-4 text-gray-300 text-lg">
                <p>
                  El formato <span className="text-purple-400 font-semibold">Equipos</span> es una modalidad de juego basada en la <span className="text-purple-400 font-semibold">coordinación</span>, la <span className="text-purple-400 font-semibold">estrategia grupal</span> y la <span className="text-purple-400 font-semibold">toma de decisiones en conjunto</span>. En este formato, los bladers compiten formando <span className="text-white font-semibold">equipos de tres (3) personas</span>, donde cada integrante cumple un rol clave dentro del enfrentamiento.
                </p>
                <p>
                  El combate entre equipos se decide al alcanzar un total de <span className="text-purple-400 font-bold text-2xl">6 puntos</span>. Cada punto obtenido por un integrante suma al marcador general del equipo.
                </p>
              </div>
            </div>

            {/* Condiciones */}
            <div className="bg-slate-900 border border-purple-600/30 rounded-lg p-6 md:p-8">
              <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
                <div className="w-1 h-8 bg-blue-500 rounded-full"></div>
                Condiciones del formato
              </h2>
              <div className="grid gap-4">
                <div className="flex items-start gap-3 bg-purple-500/10 border border-purple-500/30 rounded-lg p-4">
                  <CheckCircle className="w-6 h-6 text-purple-400 flex-shrink-0 mt-1" />
                  <div>
                    <p className="text-white font-semibold mb-1">Un Beyblade por jugador</p>
                    <p className="text-gray-400">Cada jugador debe utilizar <span className="text-white font-semibold">un (1) solo Beyblade por batalla</span>.</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                  <CheckCircle className="w-6 h-6 text-blue-400 flex-shrink-0 mt-1" />
                  <div>
                    <p className="text-white font-semibold mb-1">Sin cambios durante batalla</p>
                    <p className="text-gray-400">No está permitido cambiar de Bey durante una misma batalla.</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 bg-green-500/10 border border-green-500/30 rounded-lg p-4">
                  <CheckCircle className="w-6 h-6 text-green-400 flex-shrink-0 mt-1" />
                  <div>
                    <p className="text-white font-semibold mb-1">Orden estratégico</p>
                    <p className="text-gray-400">El orden de salida de los jugadores puede definirse estratégicamente por el equipo.</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
                  <CheckCircle className="w-6 h-6 text-yellow-400 flex-shrink-0 mt-1" />
                  <div>
                    <p className="text-white font-semibold mb-1">Coordinación fundamental</p>
                    <p className="text-gray-400">El trabajo en equipo y la correcta lectura del rival son fundamentales para alcanzar la victoria.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Sistema de Puntos */}
            <div className="bg-gradient-to-br from-purple-500/20 to-blue-500/20 border border-purple-500/40 rounded-lg p-6 md:p-8">
              <div className="flex items-center gap-3 mb-4">
                <Trophy className="w-8 h-8 text-purple-400" />
                <h2 className="text-2xl font-bold text-white">Sistema de puntos</h2>
              </div>
              <div className="bg-slate-900/50 rounded-lg p-6">
                <p className="text-5xl font-bold text-purple-400 text-center mb-2">6 puntos</p>
                <p className="text-gray-300 text-center text-lg">para ganar la batalla de equipos</p>
                <p className="text-gray-400 text-center mt-4">
                  Cada punto individual suma al marcador del equipo
                </p>
              </div>
            </div>

            {/* Objetivo */}
            <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/30 rounded-lg p-6 md:p-8">
              <h2 className="text-2xl font-bold text-white mb-4">El poder del trabajo en equipo</h2>
              <p className="text-gray-300 text-lg mb-4">
                Este formato busca reforzar la <span className="text-purple-400 font-semibold">identidad de equipo</span>, fomentar la comunicación entre bladers y ofrecer enfrentamientos más tácticos y emocionantes.
              </p>
              <p className="text-xl text-white font-semibold text-center mt-6 p-4 bg-purple-500/20 rounded-lg">
                En el formato Equipos, no gana un solo blader:<br />
                <span className="text-purple-400">gana el equipo que mejor se adapta y se coordina</span>.
              </p>
            </div>

          </div>
        </div>
      </section>
    </div>
    <Footer />
    </>
  );
}

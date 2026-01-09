"use client";

import { Trophy, ArrowLeft, CheckCircle } from "lucide-react";
import Link from "next/link";
import { Header } from "@/components/sections/header";
import { Footer } from "@/components/sections/footer";

export default function EstandarPage() {
  return (
    <>
      <Header />
    <div className="min-h-screen bg-gradient-to-b from-black via-blue-950 to-black">
      {/* Header */}
      <section className="relative py-16 md:py-24">
        <div className="container mx-auto px-4">
          <Link
            href="/reglamento"
            className="inline-flex items-center gap-2 text-gray-400 hover:text-blue-400 transition-colors mb-8"
          >
            <ArrowLeft className="w-5 h-5" />
            Volver al Reglamento
          </Link>
          
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-3 mb-6">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center">
                <Trophy className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-4xl md:text-6xl font-bold text-white">
                Formato Estándar
              </h1>
            </div>
            <p className="text-xl md:text-2xl text-blue-300 font-semibold">
              La modalidad base de competencia
            </p>
          </div>
        </div>
      </section>

      {/* Contenido Principal */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto space-y-8">
            
            {/* Qué es */}
            <div className="bg-slate-900 border border-blue-600/30 rounded-lg p-6 md:p-8">
              <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
                <div className="w-1 h-8 bg-blue-500 rounded-full"></div>
                ¿Qué es el formato Estándar?
              </h2>
              <div className="space-y-4 text-gray-300 text-lg">
                <p>
                  El formato <span className="text-blue-400 font-semibold">Estándar</span> es la modalidad base de competencia dentro de la FPB. Está diseñado para ofrecer un entorno de juego <span className="text-blue-400 font-semibold">equilibrado</span>, <span className="text-blue-400 font-semibold">justo</span> y <span className="text-blue-400 font-semibold">accesible</span>, donde se pone a prueba tanto la <span className="text-white font-semibold">habilidad del blader</span> como su capacidad de adaptación.
                </p>
                <p>
                  En este formato se utilizan las reglas generales del reglamento FPB, sin restricciones adicionales más allá de las establecidas oficialmente. Esto permite una competencia balanceada, ideal tanto para jugadores nuevos como para bladers con mayor experiencia.
                </p>
              </div>
            </div>

            {/* Características */}
            <div className="bg-slate-900 border border-blue-600/30 rounded-lg p-6 md:p-8">
              <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
                <div className="w-1 h-8 bg-purple-500 rounded-full"></div>
                Características del formato
              </h2>
              <div className="grid gap-4">
                <div className="flex items-start gap-3 bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                  <CheckCircle className="w-6 h-6 text-blue-400 flex-shrink-0 mt-1" />
                  <div>
                    <p className="text-white font-semibold mb-1">Reglamento oficial FPB</p>
                    <p className="text-gray-400">Se compite bajo el reglamento oficial FPB sin modificaciones.</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 bg-purple-500/10 border border-purple-500/30 rounded-lg p-4">
                  <CheckCircle className="w-6 h-6 text-purple-400 flex-shrink-0 mt-1" />
                  <div>
                    <p className="text-white font-semibold mb-1">Sin restricciones especiales</p>
                    <p className="text-gray-400">No se aplican restricciones especiales como Ban List No Meta o limitaciones ofensivas.</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 bg-green-500/10 border border-green-500/30 rounded-lg p-4">
                  <CheckCircle className="w-6 h-6 text-green-400 flex-shrink-0 mt-1" />
                  <div>
                    <p className="text-white font-semibold mb-1">Sistema de puntos estándar</p>
                    <p className="text-gray-400">El combate se decide según el sistema de puntos estándar establecido.</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
                  <CheckCircle className="w-6 h-6 text-yellow-400 flex-shrink-0 mt-1" />
                  <div>
                    <p className="text-white font-semibold mb-1">Habilidad y adaptación</p>
                    <p className="text-gray-400">Se prioriza la constancia, la lectura del rival y la correcta ejecución en cada lanzamiento.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Importancia */}
            <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/30 rounded-lg p-6 md:p-8">
              <h2 className="text-2xl font-bold text-white mb-4">La esencia del Beyblade competitivo</h2>
              <p className="text-gray-300 text-lg mb-4">
                El formato Estándar representa la <span className="text-blue-400 font-semibold">esencia del Beyblade competitivo</span> dentro de la FPB y sirve como base para el ranking general.
              </p>
              <p className="text-gray-300 text-lg">
                Es el <span className="text-white font-semibold">punto de partida para todo blader</span> que quiera demostrar su nivel de manera integral.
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

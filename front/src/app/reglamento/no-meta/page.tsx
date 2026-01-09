"use client";

import { Ban, ArrowLeft, Lightbulb, Target, TrendingUp, Award, FileText } from "lucide-react";
import Link from "next/link";
import { Header } from "@/components/sections/header";
import { Footer } from "@/components/sections/footer";

export default function NoMetaPage() {
  return (
    <>
      <Header />
    <div className="min-h-screen bg-gradient-to-b from-black via-green-950 to-black">
      {/* Header */}
      <section className="relative py-16 md:py-24">
        <div className="container mx-auto px-4">
          <Link
            href="/reglamento"
            className="inline-flex items-center gap-2 text-gray-400 hover:text-green-400 transition-colors mb-8"
          >
            <ArrowLeft className="w-5 h-5" />
            Volver al Reglamento
          </Link>
          
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-3 mb-6">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-green-500 to-green-700 flex items-center justify-center">
                <Ban className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-4xl md:text-6xl font-bold text-white">
                Formato No Meta
              </h1>
            </div>
            <p className="text-xl md:text-2xl text-green-300 font-semibold">
              Creatividad, variedad y habilidad real del blader
            </p>
          </div>
        </div>
      </section>

      {/* Contenido Principal */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto space-y-8">
            
            {/* Qué es */}
            <div className="bg-slate-900 border border-green-600/30 rounded-lg p-6 md:p-8">
              <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
                <div className="w-1 h-8 bg-green-500 rounded-full"></div>
                ¿Qué es el formato No Meta?
              </h2>
              <div className="space-y-4 text-gray-300 text-lg">
                <p>
                  El formato <span className="text-green-400 font-semibold">No Meta</span> es una modalidad de juego creada para fomentar la <span className="text-green-400 font-semibold">creatividad</span>, la <span className="text-green-400 font-semibold">variedad de estrategias</span> y la <span className="text-green-400 font-semibold">habilidad real del blader</span>, evitando que el juego se concentre únicamente en las combinaciones más dominantes del momento.
                </p>
                <p>
                  En este formato, no se permite el uso de piezas, combinaciones o configuraciones consideradas <span className="text-red-400 font-semibold">"meta"</span>, es decir, aquellas que por su alta efectividad, repetición constante o ventaja estadística terminan limitando la diversidad del juego.
                </p>
              </div>
            </div>

            {/* Objetivo */}
            <div className="bg-gradient-to-br from-green-500/20 to-blue-500/20 border border-green-500/40 rounded-lg p-6 md:p-8">
              <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                <Target className="w-7 h-7 text-green-400" />
                Objetivo del formato
              </h2>
              <p className="text-gray-300 text-lg">
                El objetivo del No Meta <span className="text-white font-semibold">no es restringir por restringir</span>, sino <span className="text-green-400 font-semibold">equilibrar la competencia</span>, <span className="text-green-400 font-semibold">promover la experimentación</span> y dar espacio a estilos de juego menos comunes, haciendo que cada enfrentamiento sea diferente y más estratégico.
              </p>
            </div>

            {/* Beneficios */}
            <div className="bg-slate-900 border border-green-600/30 rounded-lg p-6 md:p-8">
              <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
                <div className="w-1 h-8 bg-blue-500 rounded-full"></div>
                Este formato permite que:
              </h2>
              <div className="grid gap-4">
                <div className="flex items-start gap-3 bg-green-500/10 border border-green-500/30 rounded-lg p-4">
                  <Lightbulb className="w-6 h-6 text-green-400 flex-shrink-0 mt-1" />
                  <div>
                    <p className="text-white font-semibold mb-1">Desarrollo de nuevas combinaciones</p>
                    <p className="text-gray-400">Los bladers desarrollen nuevas combinaciones y estrategias innovadoras.</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                  <Target className="w-6 h-6 text-blue-400 flex-shrink-0 mt-1" />
                  <div>
                    <p className="text-white font-semibold mb-1">Valoración de la técnica</p>
                    <p className="text-gray-400">Se valore más la técnica de lanzamiento y toma de decisiones.</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 bg-purple-500/10 border border-purple-500/30 rounded-lg p-4">
                  <Ban className="w-6 h-6 text-purple-400 flex-shrink-0 mt-1" />
                  <div>
                    <p className="text-white font-semibold mb-1">Reducir dependencia</p>
                    <p className="text-gray-400">Se reduzca la dependencia de una sola build dominante.</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
                  <TrendingUp className="w-6 h-6 text-yellow-400 flex-shrink-0 mt-1" />
                  <div>
                    <p className="text-white font-semibold mb-1">Competencia justa y dinámica</p>
                    <p className="text-gray-400">La competencia sea más justa y dinámica para todos los participantes.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Ban List */}
            <div className="bg-gradient-to-br from-red-500/20 to-orange-500/20 border border-red-500/40 rounded-lg p-6 md:p-8">
              <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                <Ban className="w-7 h-7 text-red-400" />
                Ban List No Meta
              </h2>
              <p className="text-gray-300 text-lg mb-4">
                La <span className="text-red-400 font-semibold">Ban List No Meta</span> será actualizada periódicamente por la FPB en función del comportamiento del juego, resultados de torneos y retroalimentación de la comunidad.
              </p>
              <div className="bg-slate-900/50 rounded-lg p-4 border-l-4 border-yellow-500">
                <p className="text-yellow-400 font-semibold flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  La lista actualizada se publicará en los canales oficiales de la FPB antes de cada torneo.
                </p>
              </div>
            </div>

            {/* Filosofía */}
            <div className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/30 rounded-lg p-6 md:p-8">
              <h2 className="text-2xl font-bold text-white mb-4 text-center flex items-center justify-center gap-2">
                <Award className="w-8 h-8 text-green-400" />
                La filosofía del No Meta
              </h2>
              <p className="text-xl text-white font-semibold text-center p-4 bg-green-500/20 rounded-lg border border-green-500/40">
                El formato No Meta busca que gane <span className="text-green-400">el mejor blader</span>,<br />
                no <span className="line-through text-gray-500">la combinación más repetida</span>.
              </p>
              
              <div className="mt-8 p-6 bg-slate-900/50 rounded-lg">
                <p className="text-center text-gray-300 text-lg">
                  <span className="text-green-400 font-semibold">Creatividad</span> + 
                  <span className="text-blue-400 font-semibold"> Habilidad</span> + 
                  <span className="text-purple-400 font-semibold"> Estrategia</span>
                </p>
                <p className="text-center text-white font-bold text-2xl mt-2">
                  = Victoria en No Meta
                </p>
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

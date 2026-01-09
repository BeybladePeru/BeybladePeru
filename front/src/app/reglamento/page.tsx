"use client";

import { Shield, BookOpen, Trophy, Users, Zap, Ban, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Header } from "@/components/sections/header";
import { Footer } from "@/components/sections/footer";

export default function ReglamentoPage() {
  const formatosEspeciales = [
    {
      title: "Estándar",
      icon: Trophy,
      color: "blue",
      description: "Modalidad base de competencia. Equilibrado, justo y accesible.",
      link: "/reglamento/estandar"
    },
    {
      title: "Equipos",
      icon: Users,
      color: "purple",
      description: "Coordinación grupal. Equipos de 3 personas compitiendo juntos.",
      link: "/reglamento/equipos"
    },
    {
      title: "Full Attack",
      icon: Zap,
      color: "orange",
      description: "Agresividad y velocidad. Enfrentamientos dinámicos y rápidos.",
      link: "/reglamento/full-attack"
    },
    {
      title: "No Meta",
      icon: Ban,
      color: "green",
      description: "Creatividad y variedad. Sin combinaciones dominantes.",
      link: "/reglamento/no-meta"
    }
  ];

  return (
    <>
      <Header />
    <div className="min-h-screen bg-gradient-to-b from-black via-blue-950 to-black">
      {/* Hero Section */}
      <section className="relative py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-3 mb-6">
              <Shield className="w-12 h-12 md:w-16 md:h-16 text-blue-400" />
              <h1 className="text-4xl md:text-6xl font-bold text-white">
                Reglamento Oficial
              </h1>
            </div>
            <p className="text-xl md:text-2xl text-blue-300 font-semibold mb-4">
              Federación Peruana de Beyblade (FPB)
            </p>
            <p className="text-gray-400 text-lg">
              Reglas exclusivas desarrolladas para garantizar juego limpio, competitividad y crecimiento de la comunidad
            </p>
          </div>
        </div>
      </section>

      {/* Declaración Inicial */}
      <section className="py-12 bg-slate-900/50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="bg-blue-500/10 border-l-4 border-blue-500 p-6 rounded-r-lg">
              <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                <BookOpen className="w-6 h-6 text-blue-400" />
                Declaración Inicial
              </h2>
              <div className="space-y-4 text-gray-300">
                <p>
                  Las reglas presentadas a continuación son <span className="text-blue-400 font-semibold">exclusivas de la Federación Peruana de Beyblade (FPB)</span>.
                  La FPB <span className="text-blue-400 font-semibold">no adopta ni sigue reglamentos de otras comunidades</span>, ligas o grupos externos.
                </p>
                <p>
                  Toda competencia organizada por la FPB se rige <span className="text-blue-400 font-semibold">únicamente por este reglamento</span>, desarrollado para garantizar juego limpio, competitividad, orden y crecimiento de la comunidad a nivel nacional.
                </p>
                <p className="text-yellow-400 font-semibold">
                  Las decisiones del juez y de la organización son finales e inapelables.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Secciones del Reglamento */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto space-y-12">
            
            {/* Beyblades y Lanzadores */}
            <div className="bg-slate-900 border border-blue-600/30 rounded-lg p-6 md:p-8">
              <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
                <div className="w-1 h-8 bg-blue-500 rounded-full"></div>
                Beyblades y Lanzadores
              </h2>
              <div className="space-y-4 text-gray-300">
                <h3 className="text-xl font-semibold text-blue-400 mt-6">Uso y condiciones generales</h3>
                <ul className="space-y-2 ml-6">
                  <li className="flex items-start gap-2">
                    <span className="text-blue-400 mt-1">•</span>
                    <span>Solo se permite el uso de Beyblades del <span className="text-white font-semibold">sistema Beyblade X</span>.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-400 mt-1">•</span>
                    <span>Cualquier intento de trampa, manipulación indebida o ventaja antirreglamentaria puede resultar en <span className="text-red-400 font-semibold">descalificación inmediata</span>.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-400 mt-1">•</span>
                    <span>No se permiten piezas:</span>
                  </li>
                </ul>
                <ul className="ml-12 space-y-1 text-gray-400">
                  <li>- Alteradas</li>
                  <li>- Modificadas</li>
                  <li>- Limadas</li>
                  <li>- Reforzadas</li>
                  <li>- Mejoradas artificialmente</li>
                </ul>
                <p className="ml-6">Esta norma aplica a Beyblades, lanzadores y empuñaduras.</p>
                <p className="ml-6">No se permite el uso de piezas rotas, defectuosas o con desgaste anormal que otorgue ventaja competitiva.</p>
              </div>
            </div>

            {/* Pintura y Personalización */}
            <div className="bg-slate-900 border border-blue-600/30 rounded-lg p-6 md:p-8">
              <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
                <div className="w-1 h-8 bg-purple-500 rounded-full"></div>
                Pintura y Personalización
              </h2>
              <div className="space-y-4 text-gray-300">
                <p>
                  Está permitido el uso de <span className="text-purple-400 font-semibold">pintura únicamente con fines de diferenciación visual</span> entre Beyblades.
                </p>
                <ul className="space-y-2 ml-6">
                  <li className="flex items-start gap-2">
                    <span className="text-purple-400 mt-1">•</span>
                    <span>La pintura <span className="text-white font-semibold">no debe aplicarse en puntos de contacto</span>, zonas de impacto, fricción o áreas que afecten el rendimiento.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-purple-400 mt-1">•</span>
                    <span>No se permite pintura que altere:</span>
                  </li>
                </ul>
                <ul className="ml-12 space-y-1 text-gray-400">
                  <li>- Peso</li>
                  <li>- Balance</li>
                  <li>- Agarre</li>
                  <li>- Comportamiento del Beyblade</li>
                </ul>
                <p className="ml-6">El juez puede <span className="text-red-400 font-semibold">prohibir el uso del Beyblade</span> si considera que la pintura influye en la batalla.</p>
                <p className="ml-6 text-yellow-400">En caso de duda, el jugador debe consultar antes de la batalla.</p>
              </div>
            </div>

            {/* Calcomanías */}
            <div className="bg-slate-900 border border-blue-600/30 rounded-lg p-6 md:p-8">
              <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
                <div className="w-1 h-8 bg-green-500 rounded-full"></div>
                Calcomanías y Decoraciones
              </h2>
              <div className="space-y-4 text-gray-300">
                <ul className="space-y-2 ml-6">
                  <li className="flex items-start gap-2">
                    <span className="text-green-400 mt-1">•</span>
                    <span>No se permiten calcomanías que afecten el rendimiento.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-green-400 mt-1">•</span>
                    <span>Las decoraciones en lanzadores o empuñaduras están permitidas solo si <span className="text-white font-semibold">no interfieren</span> en la batalla.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-green-400 mt-1">•</span>
                    <span>Si el juez determina que una decoración afecta el combate, su uso será prohibido.</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Presentación y Revisión */}
            <div className="bg-slate-900 border border-blue-600/30 rounded-lg p-6 md:p-8">
              <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
                <div className="w-1 h-8 bg-yellow-500 rounded-full"></div>
                Presentación y Revisión
              </h2>
              <div className="space-y-4 text-gray-300">
                <ul className="space-y-2 ml-6">
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-400 mt-1">•</span>
                    <span>El juez inspeccionará todas las piezas de ambos jugadores y las devolverá.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-400 mt-1">•</span>
                    <span>Antes de cada batalla, los jugadores deben mostrar sus Beyblades (frontal y posterior) <span className="text-white font-semibold">sin entregarlos</span>.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-400 mt-1">•</span>
                    <span>Tras la presentación, el jugador puede cambiar modos u orientación de piezas con autorización del juez.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-400 mt-1">•</span>
                    <span>Si un Beyblade se transforma durante la batalla, debe regresar a su forma original antes del siguiente lanzamiento.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-400 mt-1">•</span>
                    <span>Todas las acciones deben realizarse dentro del tiempo límite indicado por el juez.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-400 mt-1">•</span>
                    <span>No se permite intercambiar Beyblades o piezas durante un combate. Solo después de finalizar un encuentro.</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Posiciones y Lanzamiento */}
            <div className="bg-slate-900 border border-blue-600/30 rounded-lg p-6 md:p-8">
              <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
                <div className="w-1 h-8 bg-red-500 rounded-full"></div>
                Posiciones y Lanzamiento
              </h2>
              <div className="space-y-4 text-gray-300">
                <h3 className="text-xl font-semibold text-red-400 mt-6">Antes del lanzamiento</h3>
                <ul className="space-y-2 ml-6">
                  <li className="flex items-start gap-2">
                    <span className="text-red-400 mt-1">•</span>
                    <span>El jugador debe colocarse dentro del área de lanzamiento.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-red-400 mt-1">•</span>
                    <span>El Beyblade debe lanzarse desde una altura máxima de <span className="text-white font-semibold">20 cm</span> sobre el estadio.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-red-400 mt-1">•</span>
                    <span>Está prohibido bloquear o interferir el lanzamiento del oponente con el cuerpo, lanzador o accesorios.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-red-400 mt-1">•</span>
                    <span>La posición de lanzamiento se decide de forma justa y no puede cambiarse durante la batalla.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-red-400 mt-1">•</span>
                    <span>La cuenta oficial es: <span className="text-blue-400 font-semibold">"Tres, Dos, Uno, ¡Go Shoot!"</span></span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-red-400 mt-1">•</span>
                    <span>El Beyblade debe soltarse exactamente en la palabra <span className="text-white font-semibold">"Shoot"</span>.</span>
                  </li>
                </ul>
                
                <h3 className="text-xl font-semibold text-red-400 mt-6">Después del lanzamiento</h3>
                <ul className="space-y-2 ml-6">
                  <li className="flex items-start gap-2">
                    <span className="text-red-400 mt-1">•</span>
                    <span>Se considera lanzamiento fallido si:</span>
                  </li>
                </ul>
                <ul className="ml-12 space-y-1 text-gray-400">
                  <li>- El Bey no se suelta del lanzador</li>
                  <li>- El Bey cae tras la cuenta de lanzamiento</li>
                  <li>- El Bey toca el exterior del estadio</li>
                </ul>
                <p className="ml-6">Lanzar antes del "Shoot" se considera lanzamiento prematuro.</p>
                <p className="ml-6">Lanzar después del "Shoot" se considera lanzamiento tardío.</p>
                <p className="ml-6">La batalla comienza una vez que todos los Beys han tocado el estadio.</p>
              </div>
            </div>

            {/* Reinicios y Errores */}
            <div className="bg-slate-900 border border-blue-600/30 rounded-lg p-6 md:p-8">
              <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
                <div className="w-1 h-8 bg-orange-500 rounded-full"></div>
                Reinicios y Errores
              </h2>
              <div className="space-y-6 text-gray-300">
                <div>
                  <h3 className="text-xl font-semibold text-orange-400 mb-3">Error de lanzamiento</h3>
                  <p className="mb-2">Ocurre por lanzamientos prematuros o tardíos.</p>
                  <p className="text-white font-semibold">Consecuencia:</p>
                  <ul className="ml-6 space-y-1 text-gray-400">
                    <li>- Reinicio</li>
                    <li>- Warning</li>
                    <li>- Con 2 Warnings, el oponente recibe 1 punto</li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-orange-400 mb-3">Lanzamiento fallido</h3>
                  <p className="mb-2">Ocurre cuando:</p>
                  <ul className="ml-6 space-y-1 text-gray-400">
                    <li>- Una pieza se desprende antes de tocar el estadio</li>
                    <li>- El Bey no gira</li>
                    <li>- El Bey no se libera del lanzador</li>
                    <li>- El Bey se sale por la parte superior del estadio.</li>
                    <li>- Al momento de lanzar el jugador mueve el estadio.</li>
                  </ul>
                  <p className="text-white font-semibold mt-2">Consecuencia:</p>
                  <ul className="ml-6 space-y-1 text-gray-400">
                    <li>- Reinicio</li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-orange-400 mb-3">Interferencia</h3>
                  <p className="mb-2">Ocurre si un jugador interfiere con el lanzamiento del otro.</p>
                  <p className="text-white font-semibold">Consecuencia:</p>
                  <ul className="ml-6 space-y-1 text-gray-400">
                    <li>- Reinicio</li>
                  </ul>
                  <p className="mt-2 text-red-400">Si es intencional, grave o repetida: <span className="font-semibold">descalificación</span></p>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-orange-400 mb-3">Contacto obligatorio antes del finish</h3>
                  <p className="mb-2">Para que una batalla sea válida debe producirse <span className="text-white font-semibold">contacto entre ambos Beyblades</span> durante el desarrollo del enfrentamiento.</p>
                  <p className="mb-2">Si el Beyblade de un jugador llega a un <span className="text-blue-400 font-semibold">Xtreme Finish</span>, <span className="text-purple-400 font-semibold">Over Finish</span> o <span className="text-red-400 font-semibold">Burst Finish</span> sin que hubiere existido contacto previo con el oponente, <span className="text-blue-400 font-semibold">el juez ordenará reiniciar la batalla</span>.</p>
                  <p className="text-yellow-400">El juez evaluará evidencia de contacto (marcas, posición, video si está disponible). Si no se comprueba contacto, se aplicará el reinicio sin asignación de puntos.</p>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-orange-400 mb-3">Solicitud de reinicio</h3>
                  <p className="mb-2">Puedes solicitar un reinicio cuando:</p>
                  <ul className="space-y-2 ml-6">
                    <li className="flex items-start gap-2">
                      <span className="text-orange-400 mt-1">•</span>
                      <span>El lanzamiento del oponente interfirió con el tuyo</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-orange-400 mt-1">•</span>
                      <span>Fuiste obstruido durante el lanzamiento</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-orange-400 mt-1">•</span>
                      <span>Tu lanzador presentó una falla</span>
                    </li>
                  </ul>
                  <p className="mt-2">La solicitud debe hacerse <span className="text-white font-semibold">inmediatamente después del lanzamiento</span>, indicando claramente el motivo.</p>
                  <p className="mt-2">Solo se permite <span className="text-yellow-400 font-semibold">una solicitud de reinicio por falla de lanzador por partido</span>.</p>
                  <p className="mt-2 text-blue-400">Todas las solicitudes quedan a discreción del juez, cuya decisión es final.</p>
                </div>
              </div>
            </div>

            {/* Resultados de Batalla */}
            <div className="bg-slate-900 border border-blue-600/30 rounded-lg p-6 md:p-8">
              <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
                <div className="w-1 h-8 bg-blue-500 rounded-full"></div>
                Resultados de Batalla
              </h2>
              <div className="space-y-4 text-gray-300">
                <p>Gana el Beyblade que permanezca girando por más tiempo.</p>
                <p>El primero en alcanzar <span className="text-blue-400 font-semibold text-2xl">4 puntos</span> gana el combate.</p>
                
                <h3 className="text-xl font-semibold text-blue-400 mt-6 mb-4">Movimientos finales</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                    <p className="text-2xl font-bold text-blue-400">Xtreme Finish</p>
                    <p className="text-3xl font-bold text-white">3 puntos</p>
                  </div>
                  <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4">
                    <p className="text-2xl font-bold text-purple-400">Over Finish</p>
                    <p className="text-3xl font-bold text-white">2 puntos</p>
                  </div>
                  <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
                    <p className="text-2xl font-bold text-red-400">Burst Finish</p>
                    <p className="text-3xl font-bold text-white">2 puntos</p>
                  </div>
                  <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
                    <p className="text-2xl font-bold text-green-400">Spin Finish</p>
                    <p className="text-3xl font-bold text-white">1 punto</p>
                  </div>
                </div>

                <h3 className="text-xl font-semibold text-blue-400 mt-6">Consideraciones finales</h3>
                <ul className="space-y-2 ml-6">
                  <li className="flex items-start gap-2">
                    <span className="text-blue-400 mt-1">•</span>
                    <span>Si un Bey regresa a la zona de batalla manteniendo rotación, el finish se cancela.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-400 mt-1">•</span>
                    <span>Se le dara prioridad al <span className="text-red-400 font-semibold">Burst Finish</span> en caso de que el beyblade del oponente vaya al <span className="text-blue-400 font-semibold">Xtreme Finish </span>al mismo tiempo.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-400 mt-1">•</span>
                    <span>Está prohibido tocar los Beys antes del anuncio del juez.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-400 mt-1">•</span>
                    <span>Cualquier interferencia intencional resulta en <span className="text-red-400 font-semibold">descalificación inmediata</span>.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-400 mt-1">•</span>
                    <span>La descalificación no anula resultados previos; entra en vigor desde el momento del fallo.</span>
                  </li>
                </ul>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Formatos Especiales */}
      <section className="py-16 bg-slate-900/50">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-white text-center mb-4">
              Formatos Especiales
            </h2>
            <p className="text-gray-400 text-center mb-12">
              Explora las diferentes modalidades de competencia de la FPB
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {formatosEspeciales.map((formato) => {
                const Icon = formato.icon;
                const colorMap: any = {
                  blue: "from-blue-500 to-blue-700",
                  purple: "from-purple-500 to-purple-700",
                  orange: "from-orange-500 to-orange-700",
                  green: "from-green-500 to-green-700"
                };
                
                return (
                  <Link
                    key={formato.title}
                    href={formato.link}
                    className="group bg-slate-900 border border-blue-600/30 rounded-lg p-6 hover:border-blue-400/50 transition-all hover:scale-105"
                  >
                    <div className={`w-16 h-16 rounded-lg bg-gradient-to-br ${colorMap[formato.color]} flex items-center justify-center mb-4`}>
                      <Icon className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-2 flex items-center justify-between">
                      {formato.title}
                      <ArrowRight className="w-5 h-5 text-blue-400 group-hover:translate-x-2 transition-transform" />
                    </h3>
                    <p className="text-gray-400">{formato.description}</p>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
    <Footer />
    </>
  );
}

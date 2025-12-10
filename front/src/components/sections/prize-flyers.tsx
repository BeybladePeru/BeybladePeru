export function PrizeFlyers() {
  return (
    <div className="container mx-auto px-4 py-20">
      <div className="text-center mb-12">
        <h2 className="text-white text-4xl font-bold mb-4">Próximos Premios</h2>
        <p className="text-gray-300 text-lg">
          Participa en nuestros torneos y gana increíbles premios
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
        {/* Volante 1 */}
        <div className="bg-white aspect-[1/1.414] rounded-sm shadow-2xl overflow-hidden">
          <div className="h-full flex flex-col">
            <div className="bg-gradient-to-br from-blue-600 to-blue-800 p-8 text-white text-center">
              <h3 className="text-2xl font-bold mb-2">TORNEO NACIONAL</h3>
              <p className="text-blue-200">Diciembre 2025</p>
            </div>
            <div className="flex-1 p-8 bg-gradient-to-b from-white to-gray-50">
              <div className="text-center mb-6">
                <div className="text-blue-700 text-xl font-semibold mb-4">
                  PRIMER PREMIO
                </div>
                <div className="text-blue-900 text-4xl font-bold">
                  $5,000 USD
                </div>
                <p className="text-gray-600 mt-2">+ Set Completo Beyblade X</p>
              </div>
              <div className="space-y-3 text-gray-700">
                <div className="border-t border-blue-200 pt-3">
                  <p className="text-sm">2do Lugar: $2,500</p>
                </div>
                <div className="border-t border-blue-200 pt-3">
                  <p className="text-sm">3er Lugar: $1,000</p>
                </div>
                <div className="border-t border-blue-200 pt-3">
                  <p className="text-sm">Premios Especiales para Top 8</p>
                </div>
              </div>
            </div>
            <div className="bg-blue-600 p-4 text-white text-center">
              <p className="text-sm font-semibold">Inscripciones Abiertas</p>
            </div>
          </div>
        </div>

        {/* Volante 2 */}
        <div className="bg-white aspect-[1/1.414] rounded-sm shadow-2xl overflow-hidden">
          <div className="h-full flex flex-col">
            <div className="bg-gradient-to-br from-blue-700 to-blue-900 p-8 text-white text-center">
              <h3 className="text-2xl font-bold mb-2">CAMPEONATO REGIONAL</h3>
              <p className="text-blue-200">Enero 2026</p>
            </div>
            <div className="flex-1 p-8 bg-gradient-to-b from-white to-gray-50">
              <div className="text-center mb-6">
                <div className="text-blue-700 text-xl font-semibold mb-4">
                  GRAN PREMIO
                </div>
                <div className="text-blue-900 text-4xl font-bold">
                  $3,000 USD
                </div>
                <p className="text-gray-600 mt-2">+ Beyblades Exclusivos</p>
              </div>
              <div className="space-y-3 text-gray-700">
                <div className="border-t border-blue-200 pt-3">
                  <p className="text-sm">2do Lugar: $1,500</p>
                </div>
                <div className="border-t border-blue-200 pt-3">
                  <p className="text-sm">3er Lugar: $750</p>
                </div>
                <div className="border-t border-blue-200 pt-3">
                  <p className="text-sm">Premios hasta el 4to lugar</p>
                </div>
              </div>
            </div>
            <div className="bg-blue-700 p-4 text-white text-center">
              <p className="text-sm font-semibold">Próximamente</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

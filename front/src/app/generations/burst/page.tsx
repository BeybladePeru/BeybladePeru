/**
 * Página de la generación Beyblade Burst
 */

import { PageLayout } from "@/components/layouts/PageLayout";
import { GenerationLayout } from "@/components/generations/GenerationLayout";

export default function BurstPage() {
  return (
    <PageLayout>
      <GenerationLayout
        title="Beyblade Burst"
        subtitle="Estrategia, personalización y evolución constante"
        period="2015–2023"
        description={`Beyblade Burst redefinió completamente el sistema de juego al introducir la mecánica del Burst Finish: si un beyblade recibe un impacto crítico, puede desarmarse y perder automáticamente. Este cambio convirtió cada combate en una mezcla de fuerza, precisión y táctica, donde no siempre ganaba el más fuerte, sino el más inteligente.

La serie sigue a Valt Aoi, un protagonista optimista y perseverante cuyo crecimiento como blader refleja la evolución del propio sistema Burst. A lo largo de los años, la franquicia se expandió con múltiples sub-generaciones (God, Cho-Z, GT, Sparking, Dynamite Battle, QuadDrive), cada una agregando nuevas capas de complejidad, personalización y balance.

Burst se convirtió en la generación con mayor variedad de piezas, permitiendo a los jugadores experimentar con infinitas combinaciones. Esto impulsó una escena competitiva sólida, con torneos organizados y una comunidad muy activa a nivel global.`}
        keyAspects={[
          "Alto nivel de personalización por capas",
          "Combates más técnicos y estratégicos",
          "Fuerte enfoque en torneos y ranking competitivo",
          "Amplia variedad de piezas y combinaciones"
        ]}
        mainImage="https://res.cloudinary.com/dju1tqigl/image/upload/v1765999430/burst_z74ook.jpg"
        galleryImages={[
          "https://res.cloudinary.com/dju1tqigl/image/upload/v1765999424/61Ai-BueC7L._AC_SL1100__zhil6n.jpg",
          "https://res.cloudinary.com/dju1tqigl/image/upload/v1765999424/s-l1200_dgy3fr.jpg",
          "https://res.cloudinary.com/dju1tqigl/image/upload/v1765999424/beyblade-starter-pack-beyblade-burst-valtryek-2_ahqli6.jpg"
        ]}
      />
    </PageLayout>
  );
}

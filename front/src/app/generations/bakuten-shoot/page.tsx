/**
 * Página de la generación Bakuten Shoot
 */

import { PageLayout } from "@/components/layouts/PageLayout";
import { GenerationLayout } from "@/components/generations/GenerationLayout";

export default function BakutenShootPage() {
  return (
    <PageLayout>
      <GenerationLayout
        title="Bakuten Shoot Beyblade"
        subtitle="El nacimiento de la leyenda"
        period="1999–2005"
        description={`Bakuten Shoot Beyblade es la generación que dio origen a todo el universo Beyblade y sentó las bases tanto del anime como del juego físico. En esta etapa, los beyblades no eran solo trompos: eran extensiones del espíritu del blader, albergando en su interior a los Bit-Beasts, criaturas míticas que representaban fuerza, voluntad y personalidad. Cada combate se sentía épico, casi ritual, más cercano a una batalla espiritual que a un simple duelo mecánico.

La historia sigue principalmente a Tyson Granger (Takao Kinomiya) y su camino como blader, acompañado por personajes que se volvieron íconos de la franquicia, como Kai Hiwatari, Ray Kon y Max Tate. Los torneos internacionales, las rivalidades intensas y los conflictos internos de los personajes construyeron una narrativa profunda que conectó emocionalmente con toda una generación.

En términos de diseño, los beyblades eran mayoritariamente de plástico, con sistemas relativamente simples, pero compensados por una fuerte carga simbólica y visual. El enfoque no estaba en estadísticas o combinaciones, sino en la conexión entre blader y beyblade.`}
        keyAspects={[
          "Uso de Bit-Beasts como entidades místicas",
          "Beyblades mayormente de plástico",
          "Énfasis en la historia, el espíritu competitivo y la amistad",
          "Combates más 'fantásticos' que técnicos"
        ]}
        mainImage="https://res.cloudinary.com/dju1tqigl/image/upload/v1765999429/Bakuten-Shoot-Beyblade_pfpck9.jpg"
        galleryImages={[
          "https://res.cloudinary.com/dju1tqigl/image/upload/v1765999352/hq720_gcyphb.jpg",
          "https://res.cloudinary.com/dju1tqigl/image/upload/v1765999352/Wolborg-0Expand-Atomic-Beyblade-Shop_tcfngg.jpg",
          "https://res.cloudinary.com/dju1tqigl/image/upload/v1765999351/B-00-077-TT-2_copy__75206_e0k82d.jpg"
        ]}
      />
    </PageLayout>
  );
}

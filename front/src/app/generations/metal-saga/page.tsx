/**
 * Página de la generación Metal Saga
 */

import { PageLayout } from "@/components/layouts/PageLayout";
import { GenerationLayout } from "@/components/generations/GenerationLayout";

export default function MetalSagaPage() {
  return (
    <PageLayout>
      <GenerationLayout
        title="Metal Fusion / Masters / Fury"
        subtitle="Potencia, evolución y mitología"
        period="2008–2012"
        description={`La saga Metal marcó un renacimiento total de Beyblade. Con un enfoque más físico y competitivo, esta generación introdujo las ruedas metálicas, transformando radicalmente la experiencia de juego. Los combates se volvieron más intensos, rápidos y destructivos, con impactos reales que se sentían tanto en el estadio como en las manos del jugador.

La historia gira en torno a Gingka Hagane y su beyblade Storm Pegasus, explorando inicialmente torneos regionales en Metal Fusion, para luego escalar a competencias internacionales en Metal Masters. Finalmente, Metal Fury eleva la narrativa a un nivel casi mitológico, con los Bladers Legendarios y referencias a constelaciones, destino y equilibrio del mundo.

Esta generación introdujo una clasificación clara de tipos (Ataque, Defensa, Resistencia y Balance), lo que permitió una comprensión más técnica del juego y fomentó el pensamiento estratégico. Muchos jugadores consideran esta era como el punto medio perfecto entre historia, poder y competitividad.`}
        keyAspects={[
          "Mayor realismo físico y potencia en los combates",
          "Clasificación clara de tipos: Ataque, Defensa, Resistencia y Balance",
          "Introducción del concepto de 'bladers legendarios'",
          "Alta popularidad competitiva hasta hoy"
        ]}
        mainImage="https://res.cloudinary.com/dju1tqigl/image/upload/v1765999429/metal_fusion_wfk5m3.jpg"
        galleryImages={[
          "https://res.cloudinary.com/dju1tqigl/image/upload/v1765999351/s-l450_inpx6b.jpg",
          "https://res.cloudinary.com/dju1tqigl/image/upload/v1765999352/D_NQ_NP_811078-MLU71601169970_092023-O_i0foe2.webp",
          "https://res.cloudinary.com/dju1tqigl/image/upload/v1765999424/65a622f9f90d8f45a0109867-rock-leone-metal-fusion-beyblade-bb-30_wprl8o.jpg"
        ]}
      />
    </PageLayout>
  );
}

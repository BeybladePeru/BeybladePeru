/**
 * Página de la generación Beyblade X
 */

import { PageLayout } from "@/components/layouts/PageLayout";
import { GenerationLayout } from "@/components/generations/GenerationLayout";

export default function BeybladeXPage() {
  return (
    <PageLayout>
      <GenerationLayout
        title="Beyblade X"
        subtitle="Velocidad, agresividad y una nueva era competitiva"
        period="2023–presente"
        description={`Beyblade X representa una visión moderna y deportiva de la franquicia. Introduce el sistema Xtreme Dash, que permite a los beyblades interactuar con un riel especial dentro del estadio para ganar aceleraciones explosivas y realizar ataques extremadamente agresivos. Los combates son más cortos, intensos y espectaculares.

La narrativa abandona en gran medida la fantasía mística y adopta un enfoque más realista: ligas profesionales, equipos, patrocinadores y un entorno competitivo similar a los deportes electrónicos. Esto acerca Beyblade X a una experiencia más madura y técnica, donde la habilidad del jugador y la toma de decisiones rápidas son fundamentales.

En cuanto al diseño, Beyblade X combina metal y plástico de forma balanceada, optimizando peso, control y velocidad. Es una generación pensada tanto para nuevos jugadores como para veteranos que buscan un ritmo más extremo.`}
        keyAspects={[
          "Combates más rápidos y dinámicos",
          "Mayor énfasis en habilidad y reacción",
          "Estética moderna y competitiva",
          "Pensado para torneos y e-sports físicos"
        ]}
        mainImage="https://res.cloudinary.com/dju1tqigl/image/upload/v1765999351/beyX_tgcwnr.jpg"
        galleryImages={[
          "https://res.cloudinary.com/dju1tqigl/image/upload/v1765999352/beyblade-bbx-hunters-point-96550003-default-2_ves23w.jpg",
          "https://res.cloudinary.com/dju1tqigl/image/upload/v1765999351/61q5E77MepL._AC_SL1100__frqphw.jpg",
          "https://res.cloudinary.com/dju1tqigl/image/upload/v1765999351/61LOQ-xHnQL._AC_SL1100__bfkiuv.jpg"
        ]}
      />
    </PageLayout>
  );
}

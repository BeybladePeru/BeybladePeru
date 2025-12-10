/**
 * Data mock para torneos
 */
import { Tournament } from "@/types";

export const tournaments: Tournament[] = [
  {
    id: 1,
    name: "Campeonato de Invierno 2025",
    date: "15 de Diciembre, 2025",
    location: "Lima, Perú",
    participants: 128,
    prize: "$5,000",
    status: "Inscripciones Abiertas",
  },
  {
    id: 2,
    name: "Regionales Norte",
    date: "22 de Diciembre, 2025",
    location: "Trujillo, Perú",
    participants: 64,
    prize: "$3,000",
    status: "Inscripciones Abiertas",
  },
  {
    id: 3,
    name: "Campeonato Nacional",
    date: "10 de Enero, 2026",
    location: "Arequipa, Perú",
    participants: 96,
    prize: "$4,500",
    status: "Próximamente",
  },
];

/**
 * Data mock para redes sociales y actividad
 */
import { MessageCircle, Youtube, Twitter, Instagram } from "lucide-react";
import { SocialPlatform, RecentActivity } from "@/types";

export const socialPlatforms: SocialPlatform[] = [
  {
    name: "Discord",
    icon: MessageCircle,
    members: "25K",
    description: "Únete a batallas y discusiones diarias",
    color: "bg-blue-700 hover:bg-blue-800",
  },
  {
    name: "YouTube",
    icon: Youtube,
    members: "50K",
    description: "Mira highlights de torneos y tutoriales",
    color: "bg-blue-600 hover:bg-blue-700",
  },
  {
    name: "Twitter",
    icon: Twitter,
    members: "35K",
    description: "Últimas noticias y actualizaciones",
    color: "bg-blue-600 hover:bg-blue-700",
  },
  {
    name: "Instagram",
    icon: Instagram,
    members: "40K",
    description: "Comparte tu colección y batallas",
    color: "bg-blue-500 hover:bg-blue-600",
  },
];

export const recentActivity: RecentActivity[] = [
  {
    user: "Carlos M.",
    action: "ganó el Torneo Regional Lima",
    time: "hace 2 horas",
  },
  {
    user: "María P.",
    action: "alcanzó el Rango Maestro",
    time: "hace 5 horas",
  },
  {
    user: "Diego R.",
    action: "compartió una nueva combinación de Beyblade",
    time: "hace 8 horas",
  },
  {
    user: "Ana L.",
    action: "se unió a la comunidad",
    time: "hace 12 horas",
  },
];

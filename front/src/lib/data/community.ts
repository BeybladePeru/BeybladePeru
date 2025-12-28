/**
 * Data mock para redes sociales y actividad
 */
import { Instagram, Music, MessageCircle } from "lucide-react";
import { SocialPlatform, Collaborator } from "@/types";

export const socialPlatforms: SocialPlatform[] = [
  {
    name: "Instagram",
    icon: Instagram,
    description: "Comparte tu colección y batallas",
    url: "https://www.instagram.com/beybladezona.norte/",
  },
  {
    name: "TikTok",
    icon: Music,
    description: "Videos cortos de batallas y tips",
    url: "https://www.tiktok.com/@beybladezonanorte?lang=es-419",
  },
  {
    name: "WhatsApp",
    icon: MessageCircle,
    description: "Únete al grupo oficial para coordinar encuentros",
    url: "https://chat.whatsapp.com/GaR8lnx5JRMGEuBDjP5wyu",
  },
];
export const collaborators: Collaborator[] = [
  {
    name: "Jota Blader",
    photoUrl:
      "https://res.cloudinary.com/dju1tqigl/image/upload/v1766110041/9c0c6335e114b0e21df0ca7545ecda20_tplv-tiktokx-cropcenter_1080_1080_ezt8jg.jpg",
    profileUrl: "https://www.tiktok.com/@jotablader",
    platform: "tiktok",
  },
  {
    name: "BeyFactory",
    photoUrl:
      "https://res.cloudinary.com/dju1tqigl/image/upload/v1766110045/587788112_17883704865408694_4403051793874718231_n_xxwhve.jpg",
    profileUrl: "https://www.instagram.com/beyfactory_/",
    platform: "instagram",
  },
  {
    name: "Rarefinds.ch",
    photoUrl:
      "https://res.cloudinary.com/dju1tqigl/image/upload/v1766110040/538397038_17925695922099357_3039814995789646320_n_pdrdap.jpg",
    profileUrl: "https://www.instagram.com/rarefinds.ch/",
    platform: "instagram",
  },
  {
    name: "JPMRECORDS",
    photoUrl:
      "https://res.cloudinary.com/dju1tqigl/image/upload/v1766110041/1604b9346bde5e8717e9034416c42326_tplv-tiktokx-cropcenter_1080_1080_gmr9po.jpg",
    profileUrl: "https://www.tiktok.com/@jpmrecords",
    platform: "tiktok",
  },
  {
    name: "Extramanía",
    photoUrl:
      "https://res.cloudinary.com/dju1tqigl/image/upload/v1766865544/269627883_449811956701017_2913781628869407957_n_1_ejszkf.jpg",
    profileUrl: "https://www.facebook.com/share/17JTJnQbLK/?mibextid=wwXIfr",
    platform: "facebook",
  },
  {
    name: "Club de anime y Manga \"Kita-Dan\"",
    photoUrl:
      "https://res.cloudinary.com/dju1tqigl/image/upload/v1766865600/WhatsApp_Image_2025-12-27_at_11.53.59_AM_jh9djc.jpg",
    profileUrl: "https://chat.whatsapp.com/KD2ajWAz8pQITsrqLcKOFC",
    platform: "whatsapp",
  },
];

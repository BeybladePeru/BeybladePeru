/**
 * GenerationLayout - Componente reutilizable para páginas de generaciones
 * Principio DRY: Estructura común para todas las generaciones
 * Principio Single Responsibility: Solo maneja layout de contenido de generación
 */

import { ReactNode } from "react";
import Image from "next/image";

interface GenerationLayoutProps {
  title: string;
  subtitle: string;
  period: string;
  description: string;
  keyAspects: string[];
  mainImage: string;
  galleryImages: [string, string, string];
  children?: ReactNode;
}

export function GenerationLayout({
  title,
  subtitle,
  period,
  description,
  keyAspects,
  mainImage,
  galleryImages,
  children
}: GenerationLayoutProps) {
  return (
    <div className="container mx-auto px-4 py-16">
      {/* Header */}
      <div className="text-center mb-16">
        <div className="inline-flex items-center gap-2 bg-blue-600/20 border border-blue-400/30 px-4 py-2 rounded-full mb-6">
          <span className="text-blue-300 font-medium">{period}</span>
        </div>
        <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">
          {title}
        </h1>
        <p className="text-2xl text-blue-300 font-semibold">
          {subtitle}
        </p>
      </div>

      {/* Main Content Grid */}
      <div className="grid md:grid-cols-2 gap-12 mb-16">
        {/* Main Image */}
        <div className="relative">
          <div className="aspect-square border-2 border-blue-600/30 rounded-lg overflow-hidden">
            <Image
              src={mainImage}
              alt={title}
              width={600}
              height={600}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Description */}
        <div className="flex flex-col justify-center">
          <div className="bg-slate-900/50 border border-blue-600/20 rounded-lg p-8">
            <p className="text-gray-300 text-lg leading-relaxed whitespace-pre-line">
              {description}
            </p>
          </div>
        </div>
      </div>

      {/* Key Aspects */}
      <div className="mb-16">
        <h2 className="text-3xl font-bold text-white mb-8 text-center">
          Aspectos Clave
        </h2>
        <div className="grid md:grid-cols-2 gap-6">
          {keyAspects.map((aspect, index) => (
            <div 
              key={index}
              className="bg-slate-900/50 border border-blue-600/20 rounded-lg p-6 hover:border-blue-400/40 transition-colors"
            >
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-blue-600/20 border border-blue-400/30 rounded-full flex items-center justify-center">
                  <span className="text-blue-300 font-bold text-sm">{index + 1}</span>
                </div>
                <p className="text-gray-300 leading-relaxed flex-1">
                  {aspect}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Additional Content */}
      {children}

      {/* Image Gallery */}
      <div className="mt-16">
        <h2 className="text-3xl font-bold text-white mb-8 text-center">
          Galería Visual
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {galleryImages.map((imageUrl, index) => (
            <div 
              key={index}
              className="border border-blue-600/20 rounded-lg overflow-hidden hover:border-blue-400/40 transition-colors flex items-center justify-center"
            >
              <Image
                src={imageUrl}
                alt={`${title} - Imagen ${index + 1}`}
                width={400}
                height={400}
                className="w-auto h-auto max-w-full max-h-full object-contain"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * PageLayout - Layout reutilizable para páginas con Header y Footer
 * Principio DRY: Elimina repetición de estructura básica de página
 * Principio Open/Closed: Abierto para extensión (children), cerrado para modificación
 */

"use client";

import { Header } from "@/components/sections/header";
import { Footer } from "@/components/sections/footer";

interface PageLayoutProps {
  children: React.ReactNode;
  className?: string;
}

export function PageLayout({ children, className = "" }: PageLayoutProps) {
  const baseClasses = "min-h-screen bg-gradient-to-b from-black via-blue-950 to-black";
  
  return (
    <div className={`${baseClasses} ${className}`}>
      <Header />
      {children}
      <Footer />
    </div>
  );
}

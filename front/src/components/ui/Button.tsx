/**
 * Button - Componente reutilizable de botón
 * Principio SOLID: Single Responsibility - Solo maneja estilos y estados de botones
 * Evita duplicación de clases CSS en todo el proyecto
 */

"use client";

import { ButtonHTMLAttributes, ReactNode } from "react";
import { LucideIcon } from "lucide-react";

type ButtonVariant = "primary" | "secondary" | "danger" | "success" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: LucideIcon;
  children: ReactNode;
  isLoading?: boolean;
}

export function Button({
  variant = "primary",
  size = "md",
  icon: Icon,
  children,
  isLoading = false,
  className = "",
  disabled,
  ...props
}: ButtonProps) {
  const baseClasses = "rounded-lg font-medium transition-colors flex items-center justify-center gap-2";
  
  const variantClasses = {
    primary: "bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white disabled:from-gray-600 disabled:to-gray-600",
    secondary: "bg-slate-800 hover:bg-slate-700 text-gray-300 hover:text-white border border-blue-600/30 hover:border-blue-400",
    danger: "bg-red-500/20 hover:bg-red-500/30 text-red-300",
    success: "bg-green-500/20 hover:bg-green-500/30 text-green-300",
    ghost: "bg-transparent hover:bg-slate-800/50 text-gray-300 hover:text-white",
  };

  const sizeClasses = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2",
    lg: "px-6 py-3",
  };

  const isDisabled = disabled || isLoading;

  return (
    <button
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${isDisabled ? "cursor-not-allowed opacity-50" : ""} ${className}`}
      disabled={isDisabled}
      {...props}
    >
      {isLoading ? (
        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
      ) : Icon ? (
        <Icon className="w-5 h-5" />
      ) : null}
      {children}
    </button>
  );
}

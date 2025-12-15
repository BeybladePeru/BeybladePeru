"use client";

import Link from "next/link";
import { useSession, signOut } from "@/hooks/useSession";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const { data: session } = useSession();
  const router = useRouter();

  return (
    <nav className="bg-white shadow-md">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="text-2xl font-bold text-blue-600">
            Beyblade Perú
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center gap-6">
            <Link href="/events" className="text-gray-700 hover:text-blue-600 transition-colors">
              Eventos
            </Link>
            <Link href="/ranking" className="text-gray-700 hover:text-blue-600 transition-colors">
              Rankings
            </Link>

            {session ? (
              <>
                {session.user.role === "ADMIN" && (
                  <Link
                    href="/admin/events"
                    className="text-gray-700 hover:text-blue-600 transition-colors"
                  >
                    Admin
                  </Link>
                )}
                <Link
                  href="/profile"
                  className="text-gray-700 hover:text-blue-600 transition-colors"
                >
                  Perfil
                </Link>
                <button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
                >
                  Cerrar Sesión
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-gray-700 hover:text-blue-600 transition-colors"
                >
                  Iniciar Sesión
                </Link>
                <Link
                  href="/register"
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Registrarse
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

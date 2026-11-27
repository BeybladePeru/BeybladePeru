"use client";

import { useEffect, useState } from "react";
import api from "@/lib/services/api";

interface HealthResponse {
  status: string;
  timestamp: string;
  environment?: string;
  version?: string;
}

export default function TestPage() {
  const [healthStatus, setHealthStatus] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Probar endpoint de health check
    api
      .get<HealthResponse>("/health")
      .then((res) => {
        setHealthStatus(res.data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-lg">Cargando...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="rounded-lg bg-red-100 p-6 text-red-800">
          <h2 className="text-xl font-bold mb-2">Error de conexión</h2>
          <p>{error}</p>
          <p className="mt-4 text-sm">
            Asegúrate de que el backend esté corriendo en{" "}
            <code className="bg-red-200 px-2 py-1 rounded">
              {process.env.NEXT_PUBLIC_API_URL}
            </code>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-8">
      <div className="max-w-2xl w-full space-y-6">
        <h1 className="text-4xl font-bold text-center mb-8">
          Prueba de Conexión Backend
        </h1>

        {/* Health Check */}
        <div className="bg-green-100 border border-green-400 rounded-lg p-6">
          <h2 className="text-2xl font-semibold text-green-800 mb-4">
            Backend Conectado
          </h2>
          <pre className="bg-green-50 p-4 rounded overflow-auto text-sm">
            {JSON.stringify(healthStatus, null, 2)}
          </pre>
        </div>

        {/* Info */}
        <div className="bg-blue-100 border border-blue-400 rounded-lg p-6">
          <h3 className="text-xl font-semibold text-blue-800 mb-2">
            Configuración
          </h3>
          <ul className="space-y-2 text-blue-900">
            <li>
              <strong>Backend URL:</strong>{" "}
              <code className="bg-blue-200 px-2 py-1 rounded">
                {process.env.NEXT_PUBLIC_API_URL}
              </code>
            </li>
            <li>
              <strong>Frontend:</strong> Next.js {process.env.npm_package_version}
            </li>
            <li>
              <strong>Tailwind:</strong> v4.1.17 (configurado correctamente)
            </li>
          </ul>
        </div>

        {/* Enlaces útiles */}
        <div className="bg-gray-100 border border-gray-400 rounded-lg p-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">
            Enlaces Útiles
          </h3>
          <div className="space-y-2">
            <a
              href="/api-test/register"
              className="block bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded text-center transition"
            >
              Probar Registro
            </a>
            <a
              href="/api-test/login"
              className="block bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded text-center transition"
            >
              Probar Login
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

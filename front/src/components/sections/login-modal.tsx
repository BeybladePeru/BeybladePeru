"use client";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function LoginModal({ isOpen, onClose }: LoginModalProps) {
  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Implementar lógica de login
    console.log("Login submitted");
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center"
      onClick={onClose}
    >
      <div
        className="bg-slate-900 p-8 rounded-sm max-w-md w-full mx-4 border border-blue-600/30"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-white text-2xl font-bold mb-6">
          Login to Beyblade Peru
        </h2>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-gray-300 mb-2 text-sm">Email</label>
            <input
              type="email"
              className="w-full bg-black text-white px-4 py-2 rounded border border-blue-600/50 focus:border-blue-400 focus:outline-none transition-colors"
              placeholder="your@email.com"
              required
            />
          </div>
          <div>
            <label className="block text-gray-300 mb-2 text-sm">Password</label>
            <input
              type="password"
              className="w-full bg-black text-white px-4 py-2 rounded border border-blue-600/50 focus:border-blue-400 focus:outline-none transition-colors"
              placeholder="••••••••"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white py-2 rounded transition-colors"
          >
            Sign In
          </button>
          <p className="text-gray-400 text-center text-sm">
            ¿No tienes cuenta?{" "}
            <a href="#register" className="text-blue-400 hover:text-blue-300">
              Regístrate aquí
            </a>
          </p>
        </form>
      </div>
    </div>
  );
}

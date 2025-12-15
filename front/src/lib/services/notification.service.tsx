/**
 * Servicio de Notificaciones
 * 
 * Patrón: Singleton
 * Principios SOLID:
 * - Single Responsibility: Solo maneja notificaciones
 * - Open/Closed: Abierto a extensión, cerrado a modificación
 * - Interface Segregation: Interfaces específicas para cada tipo de notificación
 */

import toast, { Toaster } from 'react-hot-toast';

export interface NotificationOptions {
  duration?: number;
  position?: 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';
}

export interface ConfirmOptions {
  title: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void | Promise<void>;
  onCancel?: () => void;
}

/**
 * Clase Singleton para manejar notificaciones en la aplicación
 */
class NotificationService {
  private static instance: NotificationService;

  private constructor() {
    // Constructor privado para Singleton
  }

  /**
   * Obtiene la instancia única del servicio
   */
  public static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  /**
   * Muestra una notificación de éxito
   */
  success(message: string, options?: NotificationOptions): void {
    toast.success(message, {
      duration: options?.duration || 3000,
      position: options?.position || 'top-right',
      style: {
        background: '#1e293b',
        color: '#fff',
        border: '1px solid #22c55e',
      },
      iconTheme: {
        primary: '#22c55e',
        secondary: '#fff',
      },
    });
  }

  /**
   * Muestra una notificación de error
   */
  error(message: string, options?: NotificationOptions): void {
    toast.error(message, {
      duration: options?.duration || 4000,
      position: options?.position || 'top-right',
      style: {
        background: '#1e293b',
        color: '#fff',
        border: '1px solid #ef4444',
      },
      iconTheme: {
        primary: '#ef4444',
        secondary: '#fff',
      },
    });
  }

  /**
   * Muestra una notificación de advertencia
   */
  warning(message: string, options?: NotificationOptions): void {
    toast(message, {
      duration: options?.duration || 3500,
      position: options?.position || 'top-right',
      icon: '⚠️',
      style: {
        background: '#1e293b',
        color: '#fff',
        border: '1px solid #f59e0b',
      },
    });
  }

  /**
   * Muestra una notificación informativa
   */
  info(message: string, options?: NotificationOptions): void {
    toast(message, {
      duration: options?.duration || 3000,
      position: options?.position || 'top-right',
      icon: 'ℹ️',
      style: {
        background: '#1e293b',
        color: '#fff',
        border: '1px solid #3b82f6',
      },
    });
  }

  /**
   * Muestra un toast de carga (loading)
   */
  loading(message: string): string {
    return toast.loading(message, {
      position: 'top-right',
      style: {
        background: '#1e293b',
        color: '#fff',
        border: '1px solid #3b82f6',
      },
    });
  }

  /**
   * Actualiza un toast de carga existente
   */
  updateLoading(toastId: string, type: 'success' | 'error', message: string): void {
    if (type === 'success') {
      toast.success(message, {
        id: toastId,
        duration: 3000,
      });
    } else {
      toast.error(message, {
        id: toastId,
        duration: 4000,
      });
    }
  }

  /**
   * Descarta un toast específico
   */
  dismiss(toastId?: string): void {
    toast.dismiss(toastId);
  }

  /**
   * Muestra un diálogo de confirmación personalizado
   * Utiliza toast.custom para crear una UI consistente con el diseño de la app
   */
  confirm(options: ConfirmOptions): void {
    const { title, message, confirmText = 'Confirmar', cancelText = 'Cancelar', onConfirm, onCancel } = options;

    toast.custom(
      (t) => (
        <div
          className={`${
            t.visible ? 'animate-enter' : 'animate-leave'
          } max-w-md w-full bg-slate-900 border border-blue-600/30 shadow-lg rounded-lg pointer-events-auto flex flex-col p-6`}
        >
          <div className="flex items-start mb-4">
            <div className="flex-shrink-0">
              <svg
                className="h-6 w-6 text-yellow-400"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
                />
              </svg>
            </div>
            <div className="ml-3 flex-1">
              <h3 className="text-lg font-medium text-white">{title}</h3>
              {message && <p className="mt-1 text-sm text-gray-400">{message}</p>}
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button
              onClick={async () => {
                toast.dismiss(t.id);
                await onConfirm();
              }}
              className="flex-1 bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white px-4 py-2 rounded-lg transition-colors font-medium"
            >
              {confirmText}
            </button>
            <button
              onClick={() => {
                toast.dismiss(t.id);
                onCancel?.();
              }}
              className="flex-1 bg-slate-800 hover:bg-slate-700 text-gray-300 px-4 py-2 rounded-lg transition-colors font-medium border border-blue-600/30"
            >
              {cancelText}
            </button>
          </div>
        </div>
      ),
      {
        duration: Infinity,
        position: 'top-center',
      }
    );
  }

  /**
   * Promesa para confirmación (alternativa async/await)
   */
  confirmAsync(options: Omit<ConfirmOptions, 'onConfirm' | 'onCancel'>): Promise<boolean> {
    return new Promise((resolve) => {
      this.confirm({
        ...options,
        onConfirm: () => resolve(true),
        onCancel: () => resolve(false),
      });
    });
  }
}

// Exportar instancia única (Singleton)
export const notify = NotificationService.getInstance();

// Exportar componente Toaster para agregar en el layout
export { Toaster };

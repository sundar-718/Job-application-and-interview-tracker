import React, { createContext, useState, useContext, useCallback } from 'react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success', duration = 3000) => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
  }, []);

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      
      {/* Toast container overlay */}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-3 w-full max-w-sm">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`flex items-center gap-3 rounded-xl border p-4 shadow-xl backdrop-blur-md transition-all duration-300 animate-slide-in ${
              t.type === 'success'
                ? 'border-emerald-500/20 bg-emerald-950/80 text-emerald-300'
                : t.type === 'error'
                ? 'border-rose-500/20 bg-rose-950/80 text-rose-300'
                : 'border-blue-500/20 bg-blue-950/80 text-blue-300'
            }`}
          >
            {t.type === 'success' && <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />}
            {t.type === 'error' && <AlertTriangle className="h-5 w-5 shrink-0 text-rose-400" />}
            {t.type === 'info' && <Info className="h-5 w-5 shrink-0 text-blue-400" />}
            
            <p className="flex-1 text-sm font-medium">{t.message}</p>
            
            <button
              onClick={() => removeToast(t.id)}
              className="rounded-lg p-1 hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

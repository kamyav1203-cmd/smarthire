import React, { useEffect } from 'react';
import { CheckCircle, XCircle, AlertCircle, X } from 'lucide-react';

const Toast = ({ message, type = 'success', onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 4000);

    return () => clearTimeout(timer);
  }, [onClose]);

  const typeStyles = {
    success: {
      bg: 'bg-emerald-950/90 border-emerald-500/50 text-emerald-200',
      icon: <CheckCircle className="w-5 h-5 text-emerald-400" />
    },
    error: {
      bg: 'bg-rose-950/90 border-rose-500/50 text-rose-200',
      icon: <XCircle className="w-5 h-5 text-rose-400" />
    },
    info: {
      bg: 'bg-blue-950/90 border-blue-500/50 text-blue-200',
      icon: <AlertCircle className="w-5 h-5 text-blue-400" />
    }
  };

  const style = typeStyles[type] || typeStyles.success;

  return (
    <div className={`fixed bottom-5 right-5 z-50 flex items-center p-4 rounded-xl border backdrop-blur-md shadow-2xl transition-all duration-300 max-w-sm ${style.bg}`}>
      <div className="flex-shrink-0 mr-3">
        {style.icon}
      </div>
      <div className="flex-1 text-sm font-medium mr-4">
        {message}
      </div>
      <button
        onClick={onClose}
        className="flex-shrink-0 text-gray-400 hover:text-gray-200 transition-colors p-1 rounded-lg hover:bg-white/5"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export default Toast;

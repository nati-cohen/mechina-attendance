import { Info, AlertCircle, CheckCircle } from 'lucide-react';

interface ToastProps {
  toast: { message: string; type: 'info' | 'success' | 'error' } | null;
}

export default function Toast({ toast }: ToastProps) {
  if (!toast) return null;

  return (
    <div className={`fixed bottom-24 left-1/2 transform -translate-x-1/2 px-4 py-3 rounded-xl shadow-lg flex items-center gap-3 z-50 pointer-events-none w-[90%] max-w-sm animate-in slide-in-from-bottom-4 fade-in ${
      toast.type === 'error' ? 'bg-red-600 text-white' : 
      toast.type === 'success' ? 'bg-green-600 text-white' : 
      'bg-gray-800 text-white'
    }`}>
      {toast.type === 'error' ? <AlertCircle className="w-5 h-5" /> : 
       toast.type === 'success' ? <CheckCircle className="w-5 h-5" /> : 
       <Info className="w-5 h-5" />}
      <span className="text-sm font-medium">{toast.message}</span>
    </div>
  );
}

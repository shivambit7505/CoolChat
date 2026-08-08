import React, { useEffect, useState } from 'react';
import { X, Eye, ShieldCheck, Lock } from 'lucide-react';

interface Props {
  status: any;
  onClose: () => void;
}

export const StatusViewerScreen: React.FC<Props> = ({ status, onClose }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          onClose();
          return 100;
        }
        return p + 2;
      });
    }, 100);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col justify-between p-4 select-none">
      {/* Top Progress Bar */}
      <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden mb-4">
        <div className="bg-emerald-400 h-full transition-all duration-100" style={{ width: `${progress}%` }}></div>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between z-10 px-2">
        <div className="flex items-center gap-3">
          <img src={status.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'} alt={status.displayName} className="w-10 h-10 rounded-full object-cover border border-emerald-400" />
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-1">
              {status.displayName}
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            </h3>
            <p className="text-[10px] text-slate-400">24h Disappearing Status</p>
          </div>
        </div>

        <button onClick={onClose} className="p-2 text-slate-400 hover:text-white">
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* Story Content Media */}
      <div className="my-auto flex flex-col items-center justify-center max-w-lg mx-auto w-full">
        {status.mediaUrl && (
          <img src={status.mediaUrl} alt="Status media" className="max-h-[65vh] rounded-3xl object-contain shadow-2xl border border-slate-800" />
        )}
        {status.caption && (
          <p className="text-lg font-bold text-white text-center mt-6 bg-slate-900/80 px-6 py-3 rounded-2xl border border-slate-800">
            {status.caption}
          </p>
        )}
      </div>

      {/* Footer Info */}
      <div className="flex items-center justify-between text-xs text-slate-400 px-4 py-2 bg-slate-900/80 rounded-2xl border border-slate-800">
        <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
          <Lock className="w-3.5 h-3.5" /> End-to-End Encrypted
        </span>
        <span className="flex items-center gap-1 font-mono">
          <Eye className="w-4 h-4 text-cyan-400" /> {status.viewsCount || 42} views
        </span>
      </div>
    </div>
  );
};

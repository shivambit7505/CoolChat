import React, { useState, useEffect } from 'react';
import { Phone, Video, ArrowDownLeft, ArrowUpRight, PhoneMissed, Shield, Clock } from 'lucide-react';
import { ApiService } from '../../services/api.js';

interface Props {
  onStartCall: (contact: any, callType: 'voice' | 'video') => void;
}

export const CallHistoryScreen: React.FC<Props> = ({ onStartCall }) => {
  const [calls, setCalls] = useState<any[]>([]);

  useEffect(() => {
    loadCallHistory();
  }, []);

  const loadCallHistory = async () => {
    try {
      const res = await ApiService.getCallHistory();
      if (res.success) {
        setCalls(res.calls);
      }
    } catch (e) {
      console.error('Call history error:', e);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col p-4 pb-20 max-w-2xl mx-auto w-full select-none">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Call History</h1>
          <p className="text-xs text-slate-400">Internet WebRTC Calls Only</p>
        </div>
        <span className="text-[10px] text-emerald-400 font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30">
          🔒 Encrypted
        </span>
      </header>

      <div className="space-y-3">
        {calls.map((call) => {
          const isVoice = call.type === 'voice';
          const isMissed = call.status === 'missed';

          return (
            <div
              key={call.id}
              className="glass-card rounded-2xl p-4 flex items-center justify-between border border-slate-800/60 hover:bg-slate-800/80 transition-colors"
            >
              <div className="flex items-center gap-3.5">
                <img src={call.peerAvatar} alt={call.peerName} className="w-12 h-12 rounded-2xl object-cover" />

                <div>
                  <h3 className="text-sm font-bold text-white">{call.peerName}</h3>
                  <div className="flex items-center gap-1.5 text-xs mt-0.5">
                    {call.direction === 'incoming' && <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-400" />}
                    {call.direction === 'outgoing' && <ArrowUpRight className="w-3.5 h-3.5 text-cyan-400" />}
                    {call.direction === 'missed' && <PhoneMissed className="w-3.5 h-3.5 text-rose-400" />}

                    <span className={isMissed ? 'text-rose-400 font-medium' : 'text-slate-400'}>
                      {call.direction} • {new Date(call.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => onStartCall({ displayName: call.peerName, avatarUrl: call.peerAvatar }, 'voice')}
                  className="p-2.5 rounded-xl text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors"
                >
                  <Phone className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onStartCall({ displayName: call.peerName, avatarUrl: call.peerAvatar }, 'video')}
                  className="p-2.5 rounded-xl text-slate-400 hover:text-cyan-400 hover:bg-cyan-500/10 transition-colors"
                >
                  <Video className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

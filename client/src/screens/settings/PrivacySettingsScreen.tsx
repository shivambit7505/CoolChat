import React, { useState } from 'react';
import { ArrowLeft, Eye, CheckCheck, Keyboard, Clock, ShieldAlert } from 'lucide-react';

interface Props {
  onBack: () => void;
}

export const PrivacySettingsScreen: React.FC<Props> = ({ onBack }) => {
  const [lastSeen, setLastSeen] = useState('nobody');
  const [onlineStatus, setOnlineStatus] = useState(false);
  const [readReceipts, setReadReceipts] = useState(false);
  const [typingIndicator, setTypingIndicator] = useState(false);
  const [disappearingTtl, setDisappearingTtl] = useState('24h');

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col p-4 pb-20 max-w-2xl mx-auto w-full select-none">
      <header className="flex items-center gap-3 mb-6">
        <button onClick={onBack} className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-white">Privacy Controls</h1>
          <p className="text-xs text-slate-400">Granular User Visibility & Presence Settings</p>
        </div>
      </header>

      <div className="space-y-4">
        {/* Last Seen Rule */}
        <div className="glass-card rounded-2xl p-4 border border-slate-800 space-y-2">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Eye className="w-4 h-4 text-emerald-400" />
            Last Seen & Online
          </h3>
          <p className="text-xs text-slate-400">Who can see when you were last active</p>

          <div className="flex gap-2 pt-2">
            {['everyone', 'contacts', 'nobody'].map((rule) => (
              <button
                key={rule}
                onClick={() => setLastSeen(rule)}
                className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold capitalize transition-colors ${
                  lastSeen === rule
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                    : 'bg-slate-900/60 text-slate-400 hover:bg-slate-800'
                }`}
              >
                {rule}
              </button>
            ))}
          </div>
        </div>

        {/* Online Status Toggle */}
        <div className="glass-card rounded-2xl p-4 border border-slate-800 flex items-center justify-between">
          <div>
            <h4 className="text-sm font-bold text-white">Show Online Status</h4>
            <p className="text-xs text-slate-400">Display green active badge when in app</p>
          </div>
          <input
            type="checkbox"
            checked={onlineStatus}
            onChange={(e) => setOnlineStatus(e.target.checked)}
            className="w-5 h-5 accent-emerald-500 cursor-pointer"
          />
        </div>

        {/* Read Receipts Toggle */}
        <div className="glass-card rounded-2xl p-4 border border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CheckCheck className="w-5 h-5 text-cyan-400" />
            <div>
              <h4 className="text-sm font-bold text-white">Read Receipts (✓✓ / 🔵🔵)</h4>
              <p className="text-xs text-slate-400">If disabled, you won't send or see read receipts</p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={readReceipts}
            onChange={(e) => setReadReceipts(e.target.checked)}
            className="w-5 h-5 accent-emerald-500 cursor-pointer"
          />
        </div>

        {/* Typing Indicator Toggle */}
        <div className="glass-card rounded-2xl p-4 border border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Keyboard className="w-5 h-5 text-indigo-400" />
            <div>
              <h4 className="text-sm font-bold text-white">Typing Indicator</h4>
              <p className="text-xs text-slate-400">Show "is typing..." status while drafting</p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={typingIndicator}
            onChange={(e) => setTypingIndicator(e.target.checked)}
            className="w-5 h-5 accent-emerald-500 cursor-pointer"
          />
        </div>

        {/* Disappearing Messages Timers */}
        <div className="glass-card rounded-2xl p-4 border border-slate-800 space-y-3">
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-amber-400" />
            <div>
              <h4 className="text-sm font-bold text-white">Default Disappearing Timer</h4>
              <p className="text-xs text-slate-400">Auto-purge messages from device & server</p>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2 pt-1">
            {['off', '30s', '5m', '1h', '24h', '7d', '30d'].map((ttl) => (
              <button
                key={ttl}
                onClick={() => setDisappearingTtl(ttl)}
                className={`py-2 px-2 rounded-xl text-xs font-mono font-semibold transition-colors ${
                  disappearingTtl === ttl
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                    : 'bg-slate-900/60 text-slate-400 hover:bg-slate-800'
                }`}
              >
                {ttl}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { X, Image, Send, Lock, Globe, Users, UserX } from 'lucide-react';
import { ApiService } from '../../services/api.js';

interface Props {
  onClose: () => void;
  onCreated: () => void;
}

export const CreateStatusScreen: React.FC<Props> = ({ onClose, onCreated }) => {
  const [caption, setCaption] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [privacyRule, setPrivacyRule] = useState('contacts');
  const [loading, setLoading] = useState(false);

  const handlePost = async () => {
    if (!caption && !mediaUrl) return;
    setLoading(true);

    try {
      await ApiService.createStatus({
        mediaUrl: mediaUrl || 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80',
        mediaType: 'photo',
        caption,
        privacyRule
      });
      onCreated();
      onClose();
    } catch (e) {
      console.error('Post status error:', e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col justify-between p-6 select-none border border-slate-800">
      <header className="flex items-center justify-between">
        <button onClick={onClose} className="p-2 text-slate-400 hover:text-white">
          <X className="w-6 h-6" />
        </button>
        <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
          <Lock className="w-3.5 h-3.5" /> 24-Hour E2EE Story
        </span>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center space-y-4 max-w-lg mx-auto w-full">
        <textarea
          placeholder="What's on your mind? (Encrypted status)"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          className="w-full glass-input rounded-3xl p-6 text-lg font-bold text-center text-white border border-slate-800 h-40 resize-none focus:border-emerald-500"
        />

        {/* Privacy Selector */}
        <div className="flex items-center gap-2 bg-slate-900/90 p-1.5 rounded-2xl border border-slate-800">
          <span className="text-[11px] text-slate-400 font-semibold px-2">Who can see:</span>
          {['everyone', 'contacts', 'nobody'].map((rule) => (
            <button
              key={rule}
              onClick={() => setPrivacyRule(rule)}
              className={`px-3 py-1 rounded-xl text-xs font-semibold capitalize transition-all ${
                privacyRule === rule ? 'bg-emerald-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              {rule}
            </button>
          ))}
        </div>
      </main>

      <footer className="max-w-lg mx-auto w-full flex items-center justify-between">
        <button className="p-3 text-emerald-400 glass-card rounded-2xl">
          <Image className="w-6 h-6" />
        </button>

        <button
          onClick={handlePost}
          disabled={loading || (!caption && !mediaUrl)}
          className="py-3 px-8 bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold rounded-2xl glow-emerald flex items-center gap-2 disabled:opacity-50"
        >
          <span>Share Story</span>
          <Send className="w-4 h-4" />
        </button>
      </footer>
    </div>
  );
};

import React, { useState } from 'react';
import { User, AtSign, ShieldCheck, ArrowRight } from 'lucide-react';
import { ApiService } from '../../services/api.js';
import { KeyChain } from '../../crypto/keychain.js';

interface Props {
  setupToken: string;
  phone: string;
  onCompleted: (userSession: any) => void;
}

export const UsernameSetupScreen: React.FC<Props> = ({ setupToken, phone, onCompleted }) => {
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('Building SecureX 🔐');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName || !username) {
      setError('Please provide your name and a username.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Generate cryptographic identity on device
      const deviceKeys = await KeyChain.generateDeviceIdentity();

      const res = await ApiService.setupProfile({
        setupToken,
        username: username.replace(/^@/, ''),
        displayName,
        bio,
        identityPublicKey: deviceKeys.identityPublicKey
      });

      if (res.success) {
        // Save token and cryptographic private keys locally
        localStorage.setItem('securex_auth_token', res.token);
        localStorage.setItem('securex_identity_pub', deviceKeys.identityPublicKey);
        localStorage.setItem('securex_identity_priv', deviceKeys.identityPrivateKey);

        onCompleted(res);
      } else {
        setError(res.error || 'Failed to complete profile setup.');
      }
    } catch (err: any) {
      setError(err.message || 'Error generating encryption keys.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4 relative overflow-hidden">
      <div className="w-full max-w-md glass-panel rounded-3xl p-8 shadow-2xl relative border border-slate-800/80">
        <div className="flex flex-col items-center mb-6 text-center">
          <div className="w-14 h-14 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center mb-3">
            <User className="w-7 h-7 text-cyan-400" />
          </div>
          <h2 className="text-2xl font-bold text-white">Create Profile</h2>
          <p className="text-slate-400 text-xs mt-1">Set up your username and display name</p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">Your Name</label>
            <div className="relative">
              <User className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-500" />
              <input
                type="text"
                placeholder="Shivam Kumar"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full glass-input rounded-xl pl-10 pr-4 py-3 text-sm"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">Username</label>
            <div className="relative">
              <AtSign className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-500" />
              <input
                type="text"
                placeholder="shivam"
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                className="w-full glass-input rounded-xl pl-10 pr-4 py-3 text-sm font-mono text-emerald-400"
                required
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Others can find you via @{username || 'username'}</p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">Status / Bio</label>
            <input
              type="text"
              placeholder="Building SecureX 🔐"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full glass-input rounded-xl px-4 py-3 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 text-slate-950 font-bold rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 mt-4"
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-xs font-medium">Generating E2EE Device Keys...</span>
              </div>
            ) : (
              <>
                <span>Complete Setup</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-800/80 text-center">
          <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            Device public prekeys will be published to directory.
          </p>
        </div>
      </div>
    </div>
  );
};

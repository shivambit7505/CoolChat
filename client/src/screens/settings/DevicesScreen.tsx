import React, { useState, useEffect } from 'react';
import { ArrowLeft, Smartphone, Monitor, Tablet, Trash2, ShieldCheck, QrCode } from 'lucide-react';
import { ApiService } from '../../services/api.js';

interface Props {
  onBack: () => void;
}

export const DevicesScreen: React.FC<Props> = ({ onBack }) => {
  const [devices, setDevices] = useState<any[]>([]);

  useEffect(() => {
    loadDevices();
  }, []);

  const loadDevices = async () => {
    try {
      const res = await ApiService.getDevices();
      if (res.success) {
        setDevices(res.devices);
      }
    } catch (e) {
      console.error('Error fetching devices:', e);
    }
  };

  const handleLogoutDevice = async (id: string) => {
    try {
      await ApiService.logoutDevice(id);
      setDevices(prev => prev.filter(d => d.id !== id));
    } catch (e) {
      console.error('Logout error:', e);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col p-4 pb-20 max-w-2xl mx-auto w-full select-none">
      <header className="flex items-center gap-3 mb-6">
        <button onClick={onBack} className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-white">Your Devices</h1>
          <p className="text-xs text-slate-400">Cryptographically Registered Device Identities</p>
        </div>
      </header>

      {/* Link New Device Button */}
      <div className="glass-panel rounded-3xl p-5 border border-emerald-500/30 bg-emerald-500/5 mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-emerald-500/20 text-emerald-400">
            <QrCode className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Link Desktop / Tablet</h3>
            <p className="text-xs text-slate-400">Scan QR Code on secondary device</p>
          </div>
        </div>
        <button className="px-4 py-2 bg-emerald-500 text-slate-950 text-xs font-bold rounded-xl shadow-lg">
          Link Device
        </button>
      </div>

      {/* Active Device List */}
      <div className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">Active Sessions</h2>

        {devices.map((device) => (
          <div
            key={device.id}
            className="glass-card rounded-2xl p-4 flex items-center justify-between border border-slate-800"
          >
            <div className="flex items-center gap-3.5">
              {device.device_name.includes('Desktop') || device.device_name.includes('Windows') ? (
                <Monitor className="w-6 h-6 text-cyan-400" />
              ) : (
                <Smartphone className="w-6 h-6 text-emerald-400" />
              )}
              <div>
                <h4 className="text-sm font-bold text-white">{device.device_name}</h4>
                <p className="text-xs text-slate-400 font-mono">
                  {device.is_active ? '🟢 Active session' : 'Last active recently'}
                </p>
              </div>
            </div>

            <button
              onClick={() => handleLogoutDevice(device.id)}
              className="p-2 text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors"
              title="Logout Device"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

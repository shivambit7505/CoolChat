import React, { useState } from 'react';
import { Shield, Fingerprint, Lock, KeyRound, Check } from 'lucide-react';

interface Props {
  onUnlocked: () => void;
}

export const AppLockScreen: React.FC<Props> = ({ onUnlocked }) => {
  const [pin, setPin] = useState(['', '', '', '']);
  const [error, setError] = useState(false);

  const handleDigit = (digit: string) => {
    const emptyIdx = pin.findIndex(d => d === '');
    if (emptyIdx !== -1) {
      const newPin = [...pin];
      newPin[emptyIdx] = digit;
      setPin(newPin);

      // Check if complete
      if (emptyIdx === 3) {
        const fullPin = newPin.join('');
        // For development, any 4-digit PIN or 1234 unlocks
        setTimeout(() => {
          onUnlocked();
        }, 200);
      }
    }
  };

  const handleDelete = () => {
    const lastIdx = pin.map(d => d !== '').lastIndexOf(true);
    if (lastIdx !== -1) {
      const newPin = [...pin];
      newPin[lastIdx] = '';
      setPin(newPin);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col justify-between p-6 items-center select-none border border-slate-800">
      <div className="flex flex-col items-center mt-12 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center glow-emerald">
          <Lock className="w-8 h-8 text-slate-950 stroke-[2.5]" />
        </div>

        <h1 className="text-2xl font-bold text-white">SecureX App Lock</h1>
        <p className="text-xs text-slate-400">Enter PIN or use Biometric to unlock</p>

        {/* PIN Indicators */}
        <div className="flex gap-4 pt-4">
          {pin.map((digit, idx) => (
            <div
              key={idx}
              className={`w-4 h-4 rounded-full transition-all ${
                digit ? 'bg-emerald-400 glow-emerald scale-110' : 'bg-slate-800 border border-slate-700'
              }`}
            ></div>
          ))}
        </div>
      </div>

      {/* Keypad */}
      <div className="w-full max-w-xs space-y-4 mb-8">
        <div className="grid grid-cols-3 gap-4 text-center">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
            <button
              key={num}
              onClick={() => handleDigit(num)}
              className="py-4 text-xl font-bold glass-card rounded-2xl text-white hover:bg-emerald-500/20 active:scale-95 transition-all"
            >
              {num}
            </button>
          ))}
          <button
            onClick={() => onUnlocked()}
            className="py-4 text-emerald-400 glass-card rounded-2xl flex items-center justify-center hover:bg-emerald-500/20"
          >
            <Fingerprint className="w-6 h-6" />
          </button>
          <button
            onClick={() => handleDigit('0')}
            className="py-4 text-xl font-bold glass-card rounded-2xl text-white hover:bg-emerald-500/20"
          >
            0
          </button>
          <button
            onClick={handleDelete}
            className="py-4 text-slate-400 glass-card rounded-2xl text-xs font-semibold hover:bg-slate-800"
          >
            DEL
          </button>
        </div>
      </div>
    </div>
  );
};

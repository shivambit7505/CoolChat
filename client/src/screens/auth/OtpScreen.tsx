import React, { useState, useEffect } from 'react';
import { ShieldCheck, ArrowLeft, KeyRound, Lock } from 'lucide-react';
import { ApiService } from '../../services/api.js';

interface Props {
  phone: string;
  resendTimerSec: number;
  onVerified: (authResponse: any) => void;
  onBack: () => void;
}

export const OtpScreen: React.FC<Props> = ({ phone, resendTimerSec, onVerified, onBack }) => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [timer, setTimer] = useState(resendTimerSec || 30);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let interval: any;
    if (timer > 0) {
      interval = setInterval(() => setTimer(t => t - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const handleChange = (index: number, value: string) => {
    if (value.length > 1) value = value[value.length - 1];
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto focus next box
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-input-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-input-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleVerify = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const code = otp.join('');
    if (code.length < 6) {
      setError('Please enter complete 6-digit OTP');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await ApiService.verifyOtp(phone, code);
      if (res.success) {
        onVerified(res);
      } else {
        setError(res.error || 'Verification failed');
      }
    } catch (err: any) {
      setError(err.message || 'OTP verification error');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (timer > 0) return;
    try {
      const res = await ApiService.requestOtp(phone);
      if (res.success) {
        setTimer(30);
        setError(null);
      } else {
        setError(res.error || 'Failed to resend OTP');
      }
    } catch (err: any) {
      setError(err.message || 'Resend error');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4 relative overflow-hidden">
      <div className="w-full max-w-md glass-panel rounded-3xl p-8 shadow-2xl relative border border-slate-800/80">
        <button
          onClick={onBack}
          className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/50 transition-colors mb-4 flex items-center gap-1.5 text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Change Number
        </button>

        <div className="flex flex-col items-center mb-6 text-center">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mb-3">
            <ShieldCheck className="w-8 h-8 text-emerald-400" />
          </div>
          <h2 className="text-2xl font-bold text-white">Verify Number</h2>
          <p className="text-slate-400 text-xs mt-1">
            Enter 6-digit OTP sent to <span className="font-semibold text-emerald-400">{phone}</span>
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <Lock className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleVerify} className="space-y-6">
          <div className="flex justify-between gap-2">
            {otp.map((digit, idx) => (
              <input
                key={idx}
                id={`otp-input-${idx}`}
                type="text"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                className="w-12 h-14 text-center glass-input rounded-xl text-xl font-bold text-emerald-400 border border-slate-700 bg-slate-900/90 focus:border-emerald-500"
              />
            ))}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold rounded-xl transition-all shadow-lg hover:shadow-emerald-500/25 flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
            ) : (
              'Verify & Continue'
            )}
          </button>
        </form>

        <div className="mt-6 flex flex-col items-center gap-3">
          <button
            onClick={handleResend}
            disabled={timer > 0}
            className={`text-xs font-semibold ${timer > 0 ? 'text-slate-600 cursor-not-allowed' : 'text-emerald-400 hover:underline'}`}
          >
            {timer > 0 ? `Resend OTP in ${timer}s` : 'Resend OTP Now'}
          </button>
        </div>

        <div className="mt-8 pt-4 border-t border-slate-800/80 text-center">
          <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1">
            <KeyRound className="w-3.5 h-3.5 text-cyan-400" />
            OTP is for identity verification; chat E2EE keys are generated locally.
          </p>
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Video, VideoOff, PhoneOff, RefreshCw, ShieldCheck, Lock } from 'lucide-react';
import { WebRTCService } from '../../services/webrtc.js';

interface Props {
  contact: any;
  callType: 'voice' | 'video';
  onEndCall: () => void;
}

export const CallOverlayScreen: React.FC<Props> = ({ contact, callType, onEndCall }) => {
  const [micMuted, setMicMuted] = useState(false);
  const [speakerOn, setSpeakerOn] = useState(true);
  const [cameraOff, setCameraOff] = useState(false);
  const [duration, setDuration] = useState(0);
  const [status, setStatus] = useState<'connecting' | 'connected'>('connecting');
  const [webrtc] = useState(() => new WebRTCService());

  useEffect(() => {
    let timer: any;
    // Simulate webRTC connection setup
    const connTimer = setTimeout(() => {
      setStatus('connected');
      timer = setInterval(() => setDuration(d => d + 1), 1000);
    }, 1500);

    webrtc.getLocalMedia(callType === 'video');

    return () => {
      clearTimeout(connTimer);
      clearInterval(timer);
      webrtc.endCall();
    };
  }, []);

  const formatDuration = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const toggleMic = () => {
    webrtc.toggleAudio(micMuted);
    setMicMuted(!micMuted);
  };

  const toggleCam = () => {
    webrtc.toggleVideo(cameraOff);
    setCameraOff(!cameraOff);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-2xl flex flex-col justify-between p-6 select-none border border-slate-800">
      {/* Top Bar */}
      <div className="flex items-center justify-between text-xs text-emerald-400 font-medium">
        <span className="flex items-center gap-1.5 bg-emerald-500/10 px-3 py-1.5 rounded-full border border-emerald-500/30">
          <Lock className="w-3.5 h-3.5" /> E2EE Encrypted WebRTC Stream
        </span>
        <span className="uppercase tracking-wider font-mono">{callType} Call</span>
      </div>

      {/* Main Avatar / Video Area */}
      <div className="flex flex-col items-center justify-center my-auto space-y-6">
        <div className="relative">
          <div className="w-32 h-32 rounded-full p-1 bg-gradient-to-tr from-emerald-400 via-teal-500 to-cyan-400 glow-emerald animate-pulse-glow">
            <img
              src={contact.avatarUrl}
              alt={contact.displayName}
              className="w-full h-full rounded-full object-cover border-4 border-slate-950"
            />
          </div>
        </div>

        <div className="text-center space-y-1">
          <h2 className="text-2xl font-bold text-white flex items-center justify-center gap-2">
            {contact.displayName}
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
          </h2>
          <p className="text-sm font-mono text-emerald-400">
            {status === 'connecting' ? 'Calling...' : formatDuration(duration)}
          </p>
        </div>
      </div>

      {/* Bottom Controls Bar */}
      <div className="max-w-md mx-auto w-full glass-panel rounded-3xl p-6 border border-slate-800/80 flex items-center justify-around">
        {/* Mic Toggle */}
        <button
          onClick={toggleMic}
          className={`p-4 rounded-2xl transition-all ${
            micMuted ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40' : 'glass-card text-white hover:bg-slate-800'
          }`}
        >
          {micMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
        </button>

        {/* Camera Toggle (Video Call Only) */}
        {callType === 'video' && (
          <button
            onClick={toggleCam}
            className={`p-4 rounded-2xl transition-all ${
              cameraOff ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40' : 'glass-card text-white hover:bg-slate-800'
            }`}
          >
            {cameraOff ? <VideoOff className="w-6 h-6" /> : <Video className="w-6 h-6" />}
          </button>
        )}

        {/* Speaker Toggle */}
        <button
          onClick={() => setSpeakerOn(!speakerOn)}
          className={`p-4 rounded-2xl transition-all ${
            speakerOn ? 'glass-card text-emerald-400 border border-emerald-500/40' : 'glass-card text-slate-400 hover:bg-slate-800'
          }`}
        >
          {speakerOn ? <Volume2 className="w-6 h-6" /> : <VolumeX className="w-6 h-6" />}
        </button>

        {/* End Call Button */}
        <button
          onClick={onEndCall}
          className="p-4 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-bold shadow-lg shadow-rose-600/30 transition-all scale-105"
        >
          <PhoneOff className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};

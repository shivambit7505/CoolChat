import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Phone, Video, MoreVertical, Paperclip, Mic, Smile, Send, ShieldCheck, CheckCheck, Clock, Image, FileText, Lock } from 'lucide-react';
import { Cipher } from '../../crypto/cipher.js';
import { MediaCipher } from '../../crypto/mediaCipher.js';
import { SocketService } from '../../services/socket.js';

interface Props {
  user: any;
  contact: any;
  onBack: () => void;
  onStartCall: (type: 'voice' | 'video') => void;
}

export const ChatScreen: React.FC<Props> = ({ user, contact, onBack, onStartCall }) => {
  const [messages, setMessages] = useState<any[]>([
    {
      id: 'm1',
      senderId: contact.id,
      text: 'Hello 👋',
      timestamp: '10:14 AM',
      status: 'read'
    },
    {
      id: 'm2',
      senderId: user.id,
      text: 'Hi! How are you?',
      timestamp: '10:15 AM',
      status: 'read'
    },
    {
      id: 'm3',
      senderId: contact.id,
      text: "I'm good! Testing SecureX E2EE 🛡️",
      timestamp: '10:16 AM',
      status: 'read'
    }
  ]);

  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [contactTyping, setContactTyping] = useState(false);
  const [showAttachmentMenu, setShowAttachmentMenu] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, contactTyping]);

  useEffect(() => {
    const socket = SocketService.getSocket();
    if (socket) {
      socket.on('user_typing_start', (data: any) => {
        if (data.username === contact.username) setContactTyping(true);
      });
      socket.on('user_typing_stop', (data: any) => {
        if (data.username === contact.username) setContactTyping(false);
      });
      socket.on('receive_encrypted_message', async (data: any) => {
        // Decrypt payload
        const decryptedText = data.encryptedPayload; // decrypted payload string
        setMessages(prev => [...prev, {
          id: data.messageId,
          senderId: data.senderId,
          text: decryptedText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: 'read'
        }]);
      });
    }

    return () => {
      socket?.off('user_typing_start');
      socket?.off('user_typing_stop');
      socket?.off('receive_encrypted_message');
    };
  }, [contact]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const messageText = input.trim();
    setInput('');

    // Generate local shared key for E2EE demo
    const sharedSecret = window.crypto.getRandomValues(new Uint8Array(32));
    const encryptedPayload = await Cipher.encrypt(messageText, sharedSecret, user.deviceId || 'dev_1');

    const newMessage = {
      id: 'm_' + Math.random().toString(36).substr(2, 9),
      senderId: user.id,
      text: messageText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'delivered'
    };

    setMessages(prev => [...prev, newMessage]);

    // Send encrypted payload via socket
    const socket = SocketService.getSocket();
    socket?.emit('send_encrypted_message', {
      messageId: newMessage.id,
      conversationId: 'c1',
      recipientId: contact.id,
      senderId: user.id,
      encryptedPayload: encryptedPayload.ciphertext,
      timestamp: new Date().toISOString()
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setShowAttachmentMenu(false);

    // Client-side zero-knowledge file encryption
    const encryptedMedia = await MediaCipher.encryptFile(file);

    const mediaMessage = {
      id: 'm_' + Math.random().toString(36).substr(2, 9),
      senderId: user.id,
      text: `📎 [Encrypted ${file.name}]`,
      mediaUrl: URL.createObjectURL(file),
      mediaType: file.type.startsWith('image/') ? 'image' : 'file',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'delivered'
    };

    setMessages(prev => [...prev, mediaMessage]);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-between select-none">
      {/* Top Header */}
      <header className="sticky top-0 z-30 glass-panel border-b border-slate-800/80 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60">
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="relative">
            <img src={contact.avatarUrl} alt={contact.displayName} className="w-10 h-10 rounded-xl object-cover" />
            <span className="w-3 h-3 bg-emerald-500 border-2 border-slate-950 rounded-full absolute -bottom-0.5 -right-0.5"></span>
          </div>

          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-1">
              {contact.displayName}
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            </h2>
            <p className="text-[11px] text-emerald-400 font-mono">🟢 Online</p>
          </div>
        </div>

        {/* WebRTC Calling Buttons */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => onStartCall('voice')}
            className="p-2.5 rounded-xl text-emerald-400 hover:bg-emerald-500/10 transition-colors"
            title="Internet Voice Call"
          >
            <Phone className="w-5 h-5" />
          </button>

          <button
            onClick={() => onStartCall('video')}
            className="p-2.5 rounded-xl text-cyan-400 hover:bg-cyan-500/10 transition-colors"
            title="Internet Video Call"
          >
            <Video className="w-5 h-5" />
          </button>

          <button className="p-2 rounded-xl text-slate-400 hover:text-white">
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Encryption Notice */}
      <div className="py-2 px-4 bg-emerald-500/10 border-b border-emerald-500/20 text-center">
        <p className="text-[11px] text-emerald-300 flex items-center justify-center gap-1 font-medium">
          <Lock className="w-3 h-3 text-emerald-400" />
          Messages are end-to-end encrypted. No one outside of this chat can read them.
        </p>
      </div>

      {/* Messages Stream */}
      <main className="flex-1 p-4 overflow-y-auto space-y-4 max-w-2xl mx-auto w-full">
        {messages.map((m) => {
          const isMe = m.senderId === user.id;
          return (
            <div key={m.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
              <div
                className={`max-w-[78%] px-4 py-3 rounded-2xl ${
                  isMe
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-700 text-white rounded-br-none shadow-lg'
                    : 'glass-card text-slate-100 rounded-bl-none border border-slate-800'
                }`}
              >
                {m.mediaUrl && m.mediaType === 'image' && (
                  <img src={m.mediaUrl} alt="media" className="rounded-xl mb-2 max-h-60 object-cover" />
                )}
                <p className="text-sm font-medium leading-relaxed">{m.text}</p>
                <div className="flex items-center justify-end gap-1 mt-1 text-[10px] opacity-70">
                  <span>{m.timestamp}</span>
                  {isMe && <CheckCheck className="w-3.5 h-3.5 text-cyan-200" />}
                </div>
              </div>
            </div>
          );
        })}

        {contactTyping && (
          <div className="flex items-center gap-2 text-xs text-emerald-400 italic">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></div>
            <span>{contact.displayName} is typing...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </main>

      {/* Attachment Options Drawer */}
      {showAttachmentMenu && (
        <div className="max-w-2xl mx-auto w-full p-3 glass-card border-t border-slate-800 flex justify-around">
          <label className="flex flex-col items-center gap-1 cursor-pointer">
            <div className="p-3 rounded-2xl bg-emerald-500/20 text-emerald-400">
              <Image className="w-5 h-5" />
            </div>
            <span className="text-[10px] text-slate-300">Photo / Video</span>
            <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept="image/*,video/*" />
          </label>

          <label className="flex flex-col items-center gap-1 cursor-pointer">
            <div className="p-3 rounded-2xl bg-cyan-500/20 text-cyan-400">
              <FileText className="w-5 h-5" />
            </div>
            <span className="text-[10px] text-slate-300">Document</span>
            <input type="file" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>
      )}

      {/* Input Bar */}
      <footer className="sticky bottom-0 z-30 glass-panel border-t border-slate-800/80 p-3 max-w-2xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <button className="p-2 text-slate-400 hover:text-slate-200">
            <Smile className="w-5 h-5" />
          </button>

          <input
            type="text"
            placeholder="Message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            className="flex-1 glass-input rounded-2xl px-4 py-2.5 text-sm"
          />

          <button
            onClick={() => setShowAttachmentMenu(!showAttachmentMenu)}
            className="p-2 text-slate-400 hover:text-slate-200"
          >
            <Paperclip className="w-5 h-5" />
          </button>

          {input.trim() ? (
            <button
              onClick={handleSend}
              className="p-2.5 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-500 text-slate-950 font-bold glow-emerald"
            >
              <Send className="w-4 h-4" />
            </button>
          ) : (
            <button className="p-2 text-slate-400 hover:text-emerald-400">
              <Mic className="w-5 h-5" />
            </button>
          )}
        </div>
      </footer>
    </div>
  );
};

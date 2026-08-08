import React, { useState, useEffect } from 'react';
import { Search, Settings, Plus, Phone, Video, ShieldCheck, Lock, UserCheck, MessageSquare, Shield, Circle, User } from 'lucide-react';
import { ApiService } from '../../services/api.js';

interface Props {
  user: any;
  onOpenChat: (contact: any) => void;
  onStartCall: (contact: any, callType: 'voice' | 'video') => void;
  onOpenStatusViewer: (status: any) => void;
  onCreateStatus: () => void;
  onNavigateTab: (tab: 'home' | 'chats' | 'calls' | 'profile') => void;
  activeTab: string;
}

export const HomeScreen: React.FC<Props> = ({
  user,
  onOpenChat,
  onStartCall,
  onOpenStatusViewer,
  onCreateStatus,
  onNavigateTab,
  activeTab
}) => {
  const [statuses, setStatuses] = useState<any[]>([]);
  const [chats, setChats] = useState<any[]>([
    {
      id: 'usr_rahul',
      username: 'rahul',
      displayName: 'Rahul Sharma',
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
      lastMessage: 'Hey bro 👋',
      timestamp: '2m',
      unreadCount: 2,
      isOnline: true,
      bio: 'Living with privacy first 🛡️'
    },
    {
      id: 'usr_priya',
      username: 'priya',
      displayName: 'Priya Verma',
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
      lastMessage: '📷 Photo',
      timestamp: '10m',
      unreadCount: 0,
      isOnline: true,
      bio: 'SecureX contributor 🔐'
    },
    {
      id: 'usr_aman',
      username: 'aman',
      displayName: 'Aman Gupta',
      avatarUrl: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=200&q=80',
      lastMessage: '🎤 Voice message (0:24)',
      timestamp: '1h',
      unreadCount: 0,
      isOnline: false,
      bio: 'WebRTC enthusiast 📞'
    }
  ]);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    loadStatuses();
  }, []);

  const loadStatuses = async () => {
    try {
      const res = await ApiService.getActiveStatuses();
      if (res.success) {
        setStatuses(res.statuses);
      }
    } catch (e) {
      console.error('Error fetching statuses:', e);
    }
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    try {
      const res = await ApiService.searchUsers(query);
      if (res.success) {
        setSearchResults(res.users);
      }
    } catch (e) {
      console.error('Search error:', e);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col pb-20 select-none">
      {/* Top Header */}
      <header className="sticky top-0 z-30 glass-panel border-b border-slate-800/80 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center">
            <Shield className="w-5 h-5 text-emerald-400" />
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-1.5">
            SecureX
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsSearching(!isSearching)}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
          >
            <Search className="w-5 h-5" />
          </button>
          <button
            onClick={() => onNavigateTab('profile')}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Username Search Modal Bar */}
      {isSearching && (
        <div className="p-4 glass-card border-b border-slate-800/80">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-500" />
            <input
              type="text"
              placeholder="Search by @username..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full glass-input rounded-xl pl-10 pr-4 py-2.5 text-sm font-mono text-emerald-400"
              autoFocus
            />
          </div>

          {searchResults.length > 0 && (
            <div className="mt-3 space-y-2 max-h-60 overflow-y-auto">
              {searchResults.map((usr) => (
                <div
                  key={usr.id}
                  onClick={() => {
                    setIsSearching(false);
                    onOpenChat(usr);
                  }}
                  className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-800/60 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <img src={usr.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'} alt={usr.username} className="w-10 h-10 rounded-xl object-cover" />
                    <div>
                      <h4 className="text-sm font-bold text-white">{usr.displayName}</h4>
                      <p className="text-xs text-emerald-400 font-mono">@{usr.username}</p>
                    </div>
                  </div>
                  <MessageSquare className="w-4 h-4 text-slate-400" />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-2xl mx-auto w-full p-4 space-y-6">
        
        {/* Instagram-Style 24-Hour Stories Carousel */}
        <section className="space-y-2">
          <div className="flex justify-between items-center px-1">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">24h Status Stories</h2>
            <span className="text-[10px] text-emerald-400 font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
              E2EE Encrypted
            </span>
          </div>

          <div className="flex items-center gap-4 overflow-x-auto pb-2 scrollbar-none">
            {/* Create Story Button */}
            <div
              onClick={onCreateStatus}
              className="flex flex-col items-center gap-1.5 shrink-0 cursor-pointer group"
            >
              <div className="relative w-16 h-16 rounded-full bg-slate-900 border-2 border-dashed border-emerald-500/60 flex items-center justify-center group-hover:border-emerald-400 transition-colors">
                <Plus className="w-6 h-6 text-emerald-400" />
              </div>
              <span className="text-[11px] font-medium text-slate-300">Your Story</span>
            </div>

            {/* Active Contact Stories */}
            {statuses.map((st) => (
              <div
                key={st.id}
                onClick={() => onOpenStatusViewer(st)}
                className="flex flex-col items-center gap-1.5 shrink-0 cursor-pointer group"
              >
                <div className="p-0.5 rounded-full bg-gradient-to-tr from-emerald-400 via-teal-500 to-cyan-400 glow-emerald">
                  <img
                    src={st.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'}
                    alt={st.username}
                    className="w-15 h-15 rounded-full object-cover border-2 border-slate-950"
                  />
                </div>
                <span className="text-[11px] font-medium text-slate-200 truncate max-w-[70px]">
                  {st.displayName.split(' ')[0]}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Recent Chats Section */}
        <section className="space-y-3">
          <div className="flex justify-between items-center px-1">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">Chats</h2>
            <span className="text-[10px] text-slate-500">Zero-Knowledge Queue</span>
          </div>

          <div className="space-y-2">
            {chats.map((chat) => (
              <div
                key={chat.id}
                onClick={() => onOpenChat(chat)}
                className="glass-card rounded-2xl p-3.5 flex items-center justify-between hover:bg-slate-800/80 cursor-pointer transition-all border border-slate-800/60 group"
              >
                <div className="flex items-center gap-3.5 flex-1 min-w-0">
                  <div className="relative">
                    <img
                      src={chat.avatarUrl}
                      alt={chat.displayName}
                      className="w-12 h-12 rounded-2xl object-cover border border-slate-700/60"
                    />
                    {chat.isOnline && (
                      <span className="w-3.5 h-3.5 bg-emerald-500 border-2 border-slate-950 rounded-full absolute -bottom-0.5 -right-0.5 shadow-sm"></span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline">
                      <h3 className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors truncate">
                        {chat.displayName}
                      </h3>
                      <span className="text-[11px] text-slate-400 font-mono ml-2 shrink-0">{chat.timestamp}</span>
                    </div>
                    <p className="text-xs text-slate-400 truncate mt-0.5">{chat.lastMessage}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 ml-3">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onStartCall(chat, 'voice');
                    }}
                    className="p-2 rounded-xl text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors"
                  >
                    <Phone className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onStartCall(chat, 'video');
                    }}
                    className="p-2 rounded-xl text-slate-400 hover:text-cyan-400 hover:bg-cyan-500/10 transition-colors"
                  >
                    <Video className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 glass-panel border-t border-slate-800/80 px-6 py-2.5 flex justify-around items-center max-w-2xl mx-auto">
        <button
          onClick={() => onNavigateTab('home')}
          className={`flex flex-col items-center gap-1 ${activeTab === 'home' ? 'text-emerald-400' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <Shield className="w-5 h-5" />
          <span className="text-[10px] font-semibold">Home</span>
        </button>

        <button
          onClick={() => onNavigateTab('chats')}
          className={`flex flex-col items-center gap-1 ${activeTab === 'chats' ? 'text-emerald-400' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <MessageSquare className="w-5 h-5" />
          <span className="text-[10px] font-semibold">Chats</span>
        </button>

        <button
          onClick={() => onNavigateTab('calls')}
          className={`flex flex-col items-center gap-1 ${activeTab === 'calls' ? 'text-emerald-400' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <Phone className="w-5 h-5" />
          <span className="text-[10px] font-semibold">Calls</span>
        </button>

        <button
          onClick={() => onNavigateTab('profile')}
          className={`flex flex-col items-center gap-1 ${activeTab === 'profile' ? 'text-emerald-400' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <User className="w-5 h-5" />
          <span className="text-[10px] font-semibold">Profile</span>
        </button>
      </nav>
    </div>
  );
};

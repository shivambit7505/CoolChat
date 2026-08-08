import React, { useState, useEffect } from 'react';
import { PhoneLoginScreen } from './screens/auth/PhoneLoginScreen.js';
import { OtpScreen } from './screens/auth/OtpScreen.js';
import { UsernameSetupScreen } from './screens/auth/UsernameSetupScreen.js';
import { HomeScreen } from './screens/home/HomeScreen.js';
import { ChatScreen } from './screens/chat/ChatScreen.js';
import { CallOverlayScreen } from './screens/calls/CallOverlayScreen.js';
import { CallHistoryScreen } from './screens/calls/CallHistoryScreen.js';
import { ProfileScreen } from './screens/profile/ProfileScreen.js';
import { SecurityCenterScreen } from './screens/settings/SecurityCenterScreen.js';
import { PrivacySettingsScreen } from './screens/settings/PrivacySettingsScreen.js';
import { AppLockScreen } from './screens/settings/AppLockScreen.js';
import { DevicesScreen } from './screens/settings/DevicesScreen.js';
import { StatusViewerScreen } from './screens/status/StatusViewerScreen.js';
import { CreateStatusScreen } from './screens/status/CreateStatusScreen.js';
import { SocketService } from './services/socket.js';

export const App: React.FC = () => {
  // App Navigation & Session State
  const [user, setUser] = useState<any>(null);
  const [authState, setAuthState] = useState<'login' | 'otp' | 'setup' | 'authenticated'>('login');
  const [phone, setPhone] = useState('');
  const [resendTimer, setResendTimer] = useState(30);
  const [setupToken, setSetupToken] = useState('');

  // Active Navigation Tab & Screen Overlays
  const [activeTab, setActiveTab] = useState<'home' | 'chats' | 'calls' | 'profile'>('home');
  const [activeScreen, setActiveScreen] = useState<'main' | 'chat' | 'security' | 'privacy' | 'devices'>('main');
  const [activeChatContact, setActiveChatContact] = useState<any>(null);

  // Calls & Stories Overlays
  const [activeCall, setActiveCall] = useState<{ contact: any; callType: 'voice' | 'video' } | null>(null);
  const [incomingCall, setIncomingCall] = useState<any>(null);
  const [viewingStatus, setViewingStatus] = useState<any>(null);
  const [isCreatingStatus, setIsCreatingStatus] = useState(false);

  // App Lock State
  const [isAppLocked, setIsAppLocked] = useState(true);

  useEffect(() => {
    // Check local storage for existing session
    const token = localStorage.getItem('securex_auth_token');
    const storedUser = localStorage.getItem('securex_user');

    if (token && storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        setUser(parsed);
        setAuthState('authenticated');
        SocketService.initSocket(parsed.id, parsed.username);
      } catch (e) {
        localStorage.clear();
      }
    }
  }, []);

  useEffect(() => {
    if (user) {
      const socket = SocketService.initSocket(user.id, user.username);
      socket.on('incoming_call', (data: any) => {
        setIncomingCall(data);
      });
      return () => {
        socket.off('incoming_call');
      };
    }
  }, [user]);

  // Auth Callbacks
  const handleOtpRequested = (p: string, timer: number) => {
    setPhone(p);
    setResendTimer(timer);
    setAuthState('otp');
  };

  const handleOtpVerified = (res: any) => {
    if (res.isNewUser) {
      setSetupToken(res.setupToken);
      setAuthState('setup');
    } else {
      localStorage.setItem('securex_auth_token', res.token);
      localStorage.setItem('securex_user', JSON.stringify(res.user));
      setUser(res.user);
      setAuthState('authenticated');
      SocketService.initSocket(res.user.id, res.user.username);
    }
  };

  const handleSetupCompleted = (res: any) => {
    localStorage.setItem('securex_user', JSON.stringify(res.user));
    setUser(res.user);
    setAuthState('authenticated');
    SocketService.initSocket(res.user.id, res.user.username);
  };

  const handleLogout = () => {
    localStorage.clear();
    SocketService.disconnect();
    setUser(null);
    setAuthState('login');
  };

  // App Lock Interceptor
  if (isAppLocked && authState === 'authenticated') {
    return <AppLockScreen onUnlocked={() => setIsAppLocked(false)} />;
  }

  // Auth Screens
  if (authState === 'login') {
    return <PhoneLoginScreen onOtpRequested={handleOtpRequested} />;
  }

  if (authState === 'otp') {
    return (
      <OtpScreen
        phone={phone}
        resendTimerSec={resendTimer}
        onVerified={handleOtpVerified}
        onBack={() => setAuthState('login')}
      />
    );
  }

  if (authState === 'setup') {
    return (
      <UsernameSetupScreen
        setupToken={setupToken}
        phone={phone}
        onCompleted={handleSetupCompleted}
      />
    );
  }

  // Active WebRTC Call Overlay
  if (activeCall) {
    return (
      <CallOverlayScreen
        contact={activeCall.contact}
        callType={activeCall.callType}
        onEndCall={() => setActiveCall(null)}
      />
    );
  }

  // Active E2EE Chat Screen
  if (activeScreen === 'chat' && activeChatContact) {
    return (
      <ChatScreen
        user={user}
        contact={activeChatContact}
        onBack={() => setActiveScreen('main')}
        onStartCall={(type) => setActiveCall({ contact: activeChatContact, callType: type })}
      />
    );
  }

  // Security Center
  if (activeScreen === 'security') {
    return <SecurityCenterScreen onBack={() => setActiveScreen('main')} />;
  }

  // Privacy Settings
  if (activeScreen === 'privacy') {
    return <PrivacySettingsScreen onBack={() => setActiveScreen('main')} />;
  }

  // Devices Manager
  if (activeScreen === 'devices') {
    return <DevicesScreen onBack={() => setActiveScreen('main')} />;
  }

  // Story / Status Overlays
  if (viewingStatus) {
    return <StatusViewerScreen status={viewingStatus} onClose={() => setViewingStatus(null)} />;
  }

  if (isCreatingStatus) {
    return <CreateStatusScreen onClose={() => setIsCreatingStatus(false)} onCreated={() => setIsCreatingStatus(false)} />;
  }

  // Bottom Nav Tab Views
  return (
    <div className="min-h-screen bg-slate-950">
      {activeTab === 'home' || activeTab === 'chats' ? (
        <HomeScreen
          user={user}
          activeTab={activeTab}
          onOpenChat={(contact) => {
            setActiveChatContact(contact);
            setActiveScreen('chat');
          }}
          onStartCall={(contact, callType) => {
            setActiveCall({ contact, callType });
          }}
          onOpenStatusViewer={(st) => setViewingStatus(st)}
          onCreateStatus={() => setIsCreatingStatus(true)}
          onNavigateTab={(tab) => setActiveTab(tab)}
        />
      ) : null}

      {activeTab === 'calls' && (
        <>
          <CallHistoryScreen
            onStartCall={(contact, callType) => setActiveCall({ contact, callType })}
          />
          <HomeScreen
            user={user}
            activeTab={activeTab}
            onOpenChat={(contact) => {
              setActiveChatContact(contact);
              setActiveScreen('chat');
            }}
            onStartCall={(contact, callType) => setActiveCall({ contact, callType })}
            onOpenStatusViewer={(st) => setViewingStatus(st)}
            onCreateStatus={() => setIsCreatingStatus(true)}
            onNavigateTab={(tab) => setActiveTab(tab)}
          />
        </>
      )}

      {activeTab === 'profile' && (
        <>
          <ProfileScreen
            user={user}
            onOpenSecurity={() => setActiveScreen('security')}
            onOpenPrivacy={() => setActiveScreen('privacy')}
            onOpenDevices={() => setActiveScreen('devices')}
            onLogout={handleLogout}
          />
          <HomeScreen
            user={user}
            activeTab={activeTab}
            onOpenChat={(contact) => {
              setActiveChatContact(contact);
              setActiveScreen('chat');
            }}
            onStartCall={(contact, callType) => setActiveCall({ contact, callType })}
            onOpenStatusViewer={(st) => setViewingStatus(st)}
            onCreateStatus={() => setIsCreatingStatus(true)}
            onNavigateTab={(tab) => setActiveTab(tab)}
          />
        </>
      )}
    </div>
  );
};

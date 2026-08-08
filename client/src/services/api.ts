const API_BASE = '/api';

export class ApiService {
  private static getHeaders(): HeadersInit {
    const token = localStorage.getItem('securex_auth_token');
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    };
  }

  // Request OTP
  static async requestOtp(phoneNumber: string) {
    const res = await fetch(`${API_BASE}/auth/request-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phoneNumber })
    });
    return await res.json();
  }

  // Verify OTP
  static async verifyOtp(phoneNumber: string, otpCode: string, deviceName?: string) {
    const res = await fetch(`${API_BASE}/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phoneNumber, otpCode, deviceName: deviceName || 'Primary Mobile Device' })
    });
    return await res.json();
  }

  // Setup Profile & Username
  static async setupProfile(params: {
    setupToken: string;
    username: string;
    displayName: string;
    avatarUrl?: string;
    bio?: string;
    identityPublicKey?: string;
  }) {
    const res = await fetch(`${API_BASE}/auth/setup-profile`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params)
    });
    return await res.json();
  }

  // Search user by @username
  static async searchUsers(query: string) {
    const res = await fetch(`${API_BASE}/users/search?query=${encodeURIComponent(query)}`, {
      headers: this.getHeaders()
    });
    return await res.json();
  }

  // Get active 24h stories
  static async getActiveStatuses() {
    const res = await fetch(`${API_BASE}/statuses`, {
      headers: this.getHeaders()
    });
    return await res.json();
  }

  // Post 24h story
  static async createStatus(params: { mediaUrl?: string; mediaType?: string; caption?: string; privacyRule?: string }) {
    const res = await fetch(`${API_BASE}/statuses`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(params)
    });
    return await res.json();
  }

  // Get active devices
  static async getDevices() {
    const res = await fetch(`${API_BASE}/users/devices`, {
      headers: this.getHeaders()
    });
    return await res.json();
  }

  // Logout remote device
  static async logoutDevice(deviceId: string) {
    const res = await fetch(`${API_BASE}/users/devices/logout`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ deviceId })
    });
    return await res.json();
  }

  // Get Call history
  static async getCallHistory() {
    const res = await fetch(`${API_BASE}/calls/history`, {
      headers: this.getHeaders()
    });
    return await res.json();
  }
}

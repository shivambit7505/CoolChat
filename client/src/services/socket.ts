import { io, Socket } from 'socket.io-client';

export class SocketService {
  private static socket: Socket | null = null;

  static initSocket(userId: string, username: string): Socket {
    if (this.socket && this.socket.connected) {
      return this.socket;
    }

    this.socket = io('http://localhost:5000', {
      transports: ['websocket', 'polling'],
      autoConnect: true
    });

    this.socket.on('connect', () => {
      console.log('⚡ Socket connected:', this.socket?.id);
      this.socket?.emit('user_online', { userId, username });
    });

    return this.socket;
  }

  static getSocket(): Socket | null {
    return this.socket;
  }

  static disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }
}

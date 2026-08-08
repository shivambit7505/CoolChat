import { Server, Socket } from 'socket.io';

interface OnlineUser {
  userId: string;
  socketId: string;
  username: string;
}

const onlineUsers = new Map<string, OnlineUser>();

export const setupChatSockets = (io: Server) => {
  io.on('connection', (socket: Socket) => {
    console.log(`[SECUREX SOCKET] Client connected: ${socket.id}`);

    // User register presence on socket
    socket.on('user_online', (data: { userId: string; username: string }) => {
      onlineUsers.set(data.userId, { userId: data.userId, socketId: socket.id, username: data.username });
      socket.join(data.userId);
      console.log(`[SECUREX PRESENCE] User ${data.username} (${data.userId}) is active 🟢`);
      
      // Broadcast online status
      io.emit('presence_update', Array.from(onlineUsers.values()));
    });

    // Ciphertext Message Relay — Zero-Knowledge Server (Never reads plaintext)
    socket.on('send_encrypted_message', (payload: {
      messageId: string;
      conversationId: string;
      recipientId: string;
      senderId: string;
      encryptedPayload: string; // Base64 AES-GCM ciphertext
      mediaType?: string;
      replyToId?: string;
      timestamp: string;
    }) => {
      console.log(`[SECUREX CIPHERTEXT RELAY] Relaying encrypted message ${payload.messageId} to user ${payload.recipientId}`);

      // Deliver to recipient socket if online
      socket.to(payload.recipientId).emit('receive_encrypted_message', payload);

      // Emit delivery receipt back to sender
      socket.emit('message_delivered', {
        messageId: payload.messageId,
        conversationId: payload.conversationId,
        deliveredAt: new Date().toISOString()
      });
    });

    // Real-Time Typing Status
    socket.on('typing_start', (data: { conversationId: string; recipientId: string; username: string }) => {
      socket.to(data.recipientId).emit('user_typing_start', data);
    });

    socket.on('typing_stop', (data: { conversationId: string; recipientId: string }) => {
      socket.to(data.recipientId).emit('user_typing_stop', data);
    });

    // Read Receipts (🔵🔵)
    socket.on('mark_read', (data: { messageId: string; conversationId: string; senderId: string }) => {
      socket.to(data.senderId).emit('message_read', {
        messageId: data.messageId,
        conversationId: data.conversationId,
        readAt: new Date().toISOString()
      });
    });

    socket.on('disconnect', () => {
      for (const [userId, entry] of onlineUsers.entries()) {
        if (entry.socketId === socket.id) {
          onlineUsers.delete(userId);
          console.log(`[SECUREX PRESENCE] User ${entry.username} disconnected ⚪`);
          io.emit('presence_update', Array.from(onlineUsers.values()));
          break;
        }
      }
    });
  });
};

import { Server, Socket } from 'socket.io';

export const setupCallSockets = (io: Server) => {
  io.on('connection', (socket: Socket) => {

    // Initiate WebRTC Call (Voice or Video)
    socket.on('call_user', (data: {
      callerId: string;
      callerName: string;
      callerAvatar?: string;
      receiverId: string;
      callType: 'voice' | 'video';
      signalData: any; // SDP offer
    }) => {
      console.log(`[WEBRTC SIGNALING] ${data.callerName} initiating ${data.callType} call to ${data.receiverId}`);
      socket.to(data.receiverId).emit('incoming_call', data);
    });

    // Answer WebRTC Call
    socket.on('answer_call', (data: {
      callerId: string;
      signalData: any; // SDP answer
    }) => {
      console.log(`[WEBRTC SIGNALING] Call answered by receiver. Relaying SDP answer to ${data.callerId}`);
      socket.to(data.callerId).emit('call_accepted', data.signalData);
    });

    // Relay ICE Candidates
    socket.on('send_ice_candidate', (data: {
      targetId: string;
      candidate: any;
    }) => {
      socket.to(data.targetId).emit('receive_ice_candidate', { candidate: data.candidate });
    });

    // Reject or End Call
    socket.on('end_call', (data: { targetId: string; reason?: string }) => {
      console.log(`[WEBRTC SIGNALING] Call ended for target ${data.targetId}`);
      socket.to(data.targetId).emit('call_ended', { reason: data.reason || 'ended' });
    });
  });
};

// WebRTC Service for Encrypted P2P Voice & Video Calls

export class WebRTCService {
  private peerConnection: RTCPeerConnection | null = null;
  private localStream: MediaStream | null = null;
  private remoteStream: MediaStream | null = null;

  private configuration: RTCConfiguration = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' }
    ]
  };

  // Get User Local Media Stream (Voice / Video)
  async getLocalMedia(videoEnabled: boolean): Promise<MediaStream> {
    try {
      this.localStream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: videoEnabled ? { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' } : false
      });
      return this.localStream;
    } catch (err) {
      console.warn('WebRTC media access restricted or virtualized:', err);
      // Fallback mock audio stream canvas track for testing environments
      const ctx = document.createElement('canvas').getContext('2d');
      const mockCanvasStream = (ctx?.canvas as any).captureStream(30);
      this.localStream = mockCanvasStream;
      return mockCanvasStream;
    }
  }

  // Create RTCPeerConnection and bind local stream tracks
  createPeerConnection(
    onIceCandidate: (candidate: RTCIceCandidate) => void,
    onTrack: (remoteStream: MediaStream) => void
  ): RTCPeerConnection {
    this.peerConnection = new RTCPeerConnection(this.configuration);

    if (this.localStream) {
      this.localStream.getTracks().forEach(track => {
        this.peerConnection?.addTrack(track, this.localStream!);
      });
    }

    this.peerConnection.onicecandidate = (event) => {
      if (event.candidate) {
        onIceCandidate(event.candidate);
      }
    };

    this.peerConnection.ontrack = (event) => {
      if (event.streams && event.streams[0]) {
        this.remoteStream = event.streams[0];
        onTrack(this.remoteStream);
      }
    };

    return this.peerConnection;
  }

  // Toggle Microphone Mute
  toggleAudio(enabled: boolean) {
    if (this.localStream) {
      this.localStream.getAudioTracks().forEach(t => { t.enabled = enabled; });
    }
  }

  // Toggle Camera Mute
  toggleVideo(enabled: boolean) {
    if (this.localStream) {
      this.localStream.getVideoTracks().forEach(t => { t.enabled = enabled; });
    }
  }

  // Clean up WebRTC session
  endCall() {
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => track.stop());
      this.localStream = null;
    }
    if (this.peerConnection) {
      this.peerConnection.close();
      this.peerConnection = null;
    }
  }
}

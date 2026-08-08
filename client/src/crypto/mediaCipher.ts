import { Cipher } from './cipher.js';

export interface EncryptedMediaFile {
  encryptedBlob: Blob;
  mediaKeyBase64: string;
  ivBase64: string;
  mimeType: string;
}

export class MediaCipher {
  // Encrypt File client-side into zero-knowledge encrypted Blob
  static async encryptFile(file: File): Promise<EncryptedMediaFile> {
    const arrayBuffer = await file.arrayBuffer();
    const mediaKey = window.crypto.getRandomValues(new Uint8Array(32));
    const iv = window.crypto.getRandomValues(new Uint8Array(12));

    const cryptoKey = await window.crypto.subtle.importKey(
      'raw',
      mediaKey.buffer as ArrayBuffer,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt']
    );

    const encryptedContent = await window.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv: iv.buffer as ArrayBuffer },
      cryptoKey,
      arrayBuffer
    );

    const encryptedBlob = new Blob([encryptedContent], { type: 'application/octet-stream' });
    
    // Base64 encodings for key and iv
    const mediaKeyBase64 = btoa(String.fromCharCode(...mediaKey));
    const ivBase64 = btoa(String.fromCharCode(...iv));

    return {
      encryptedBlob,
      mediaKeyBase64,
      ivBase64,
      mimeType: file.type
    };
  }

  // Decrypt downloaded encrypted Blob locally using key from E2EE message
  static async decryptFile(encryptedBlob: Blob, mediaKeyBase64: string, ivBase64: string, mimeType: string): Promise<string> {
    const encryptedArrayBuffer = await encryptedBlob.arrayBuffer();
    
    const mediaKey = new Uint8Array(atob(mediaKeyBase64).split('').map(c => c.charCodeAt(0)));
    const iv = new Uint8Array(atob(ivBase64).split('').map(c => c.charCodeAt(0)));

    const cryptoKey = await window.crypto.subtle.importKey(
      'raw',
      mediaKey.buffer as ArrayBuffer,
      { name: 'AES-GCM', length: 256 },
      false,
      ['decrypt']
    );

    const decryptedBuf = await window.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: iv.buffer as ArrayBuffer },
      cryptoKey,
      encryptedArrayBuffer
    );

    const decryptedBlob = new Blob([decryptedBuf], { type: mimeType });
    return URL.createObjectURL(decryptedBlob);
  }
}

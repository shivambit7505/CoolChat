// SecureX Payload Cipher (AES-256-GCM + IV + WebCrypto API)

export interface EncryptedPayload {
  ciphertext: string; // Base64
  iv: string;         // Base64
  authTag?: string;
  senderDeviceId: string;
}

export class Cipher {
  // Convert string to Uint8Array
  private static strToUint8(str: string): Uint8Array {
    return new TextEncoder().encode(str);
  }

  // Convert Uint8Array to string
  private static uint8ToStr(arr: Uint8Array): string {
    return new TextDecoder().decode(arr);
  }

  // Convert ArrayBuffer to Base64
  private static bufferToBase64(buf: ArrayBuffer): string {
    return btoa(String.fromCharCode(...new Uint8Array(buf)));
  }

  // Convert Base64 to ArrayBuffer
  private static base64ToBuffer(b64: string): ArrayBuffer {
    const binStr = atob(b64);
    const len = binStr.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binStr.charCodeAt(i);
    }
    return bytes.buffer;
  }

  // Derive AES-GCM CryptoKey from 32-byte raw shared secret
  private static async importSharedKey(rawKey: Uint8Array): Promise<CryptoKey> {
    return await window.crypto.subtle.importKey(
      'raw',
      rawKey.buffer as ArrayBuffer,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  // Encrypt plaintext using AES-256-GCM
  static async encrypt(plaintext: string, sharedSecret: Uint8Array, senderDeviceId: string): Promise<EncryptedPayload> {
    const iv = window.crypto.getRandomValues(new Uint8Array(12)); // 96-bit GCM IV
    const key = await this.importSharedKey(sharedSecret);

    const encryptedContent = await window.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv: iv.buffer as ArrayBuffer },
      key,
      this.strToUint8(plaintext).buffer as ArrayBuffer
    );

    return {
      ciphertext: this.bufferToBase64(encryptedContent),
      iv: this.bufferToBase64(iv.buffer as ArrayBuffer),
      senderDeviceId
    };
  }

  // Decrypt ciphertext using AES-256-GCM
  static async decrypt(encryptedPayload: EncryptedPayload, sharedSecret: Uint8Array): Promise<string> {
    const iv = new Uint8Array(this.base64ToBuffer(encryptedPayload.iv));
    const ciphertextBuf = this.base64ToBuffer(encryptedPayload.ciphertext);
    const key = await this.importSharedKey(sharedSecret);

    try {
      const decryptedBuf = await window.crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: iv.buffer as ArrayBuffer },
        key,
        ciphertextBuf
      );
      return this.uint8ToStr(new Uint8Array(decryptedBuf));
    } catch (err) {
      throw new Error('E2EE Decryption Failed: Ciphertext altered or invalid key.');
    }
  }

  // Generate 32-byte Random Session Key
  static generateRandomSessionKey(): Uint8Array {
    return window.crypto.getRandomValues(new Uint8Array(32));
  }
}

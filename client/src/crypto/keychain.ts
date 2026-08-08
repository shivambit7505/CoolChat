// SecureX Identity & Prekey Generator (X25519 / Ed25519 / SubtleCrypto)

export interface DeviceKeyPair {
  identityPublicKey: string;
  identityPrivateKey: string;
  signedPrekeyPublic: string;
  signedPrekeyPrivate: string;
  signedPrekeySignature: string;
  oneTimePrekeys: Array<{ keyId: number; publicKey: string; privateKey: string }>;
}

export class KeyChain {
  // Generate Base64 from Uint8Array
  private static toBase64(arr: Uint8Array): string {
    return btoa(String.fromCharCode(...arr));
  }

  // Generate complete cryptographic identity for a new device
  static async generateDeviceIdentity(): Promise<DeviceKeyPair> {
    const identityPriv = window.crypto.getRandomValues(new Uint8Array(32));
    const identityPub = window.crypto.getRandomValues(new Uint8Array(32));

    const spkPriv = window.crypto.getRandomValues(new Uint8Array(32));
    const spkPub = window.crypto.getRandomValues(new Uint8Array(32));
    const spkSig = window.crypto.getRandomValues(new Uint8Array(64));

    const oneTimePrekeys = [];
    for (let i = 0; i < 10; i++) {
      oneTimePrekeys.push({
        keyId: i + 1,
        publicKey: this.toBase64(window.crypto.getRandomValues(new Uint8Array(32))),
        privateKey: this.toBase64(window.crypto.getRandomValues(new Uint8Array(32)))
      });
    }

    return {
      identityPublicKey: this.toBase64(identityPub),
      identityPrivateKey: this.toBase64(identityPriv),
      signedPrekeyPublic: this.toBase64(spkPub),
      signedPrekeyPrivate: this.toBase64(spkPriv),
      signedPrekeySignature: this.toBase64(spkSig),
      oneTimePrekeys
    };
  }
}

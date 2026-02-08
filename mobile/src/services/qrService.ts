import pako from 'pako';
import { QRCodeData } from '../types/models';

export class QRService {
  /**
   * Decode QR code data from Smart Mirror device.
   * QR Format: JSON payload → gzip → base64
   */
  static decodeQR(qrData: string): QRCodeData | null {
    try {
      // Decode base64
      const binaryString = atob(qrData);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      
      // Decompress gzip
      const decompressed = pako.inflate(bytes, { to: 'string' });
      
      // Parse JSON
      const data: QRCodeData = JSON.parse(decompressed);
      
      // Validate structure
      if (!this.validateQRData(data)) {
        throw new Error('Invalid QR code structure');
      }
      
      // Check timestamp (not stale)
      const now = Math.floor(Date.now() / 1000);
      const qrAge = now - data.timestamp;
      
      // QR code expires after 15 minutes
      if (qrAge > 15 * 60) {
        throw new Error('QR code expired');
      }
      
      return data;
    } catch (error) {
      console.error('QR decode error:', error);
      return null;
    }
  }
  
  /**
   * Validate QR code data structure.
   */
  private static validateQRData(data: any): data is QRCodeData {
    return (
      typeof data === 'object' &&
      typeof data.version === 'number' &&
      typeof data.deviceId === 'string' &&
      typeof data.provisioningToken === 'string' &&
      typeof data.timestamp === 'number' &&
      typeof data.publicKey === 'string' &&
      typeof data.capabilities === 'object'
    );
  }
  
  /**
   * Generate mock QR data for testing.
   */
  static generateMockQR(): string {
    const mockData: QRCodeData = {
      version: 1,
      deviceId: 'SM-TEST123456',
      provisioningToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.test',
      timestamp: Math.floor(Date.now() / 1000),
      publicKey: '-----BEGIN PUBLIC KEY-----\nMOCK_KEY\n-----END PUBLIC KEY-----',
      capabilities: {
        camera: true,
        touchscreen: true,
        nfc: false,
      },
    };
    
    // Compress and encode
    const json = JSON.stringify(mockData);
    const compressed = pako.gzip(json);
    const base64 = btoa(String.fromCharCode(...compressed));
    
    return base64;
  }
}

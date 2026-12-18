import crypto from 'crypto';
import QRCode from 'qrcode';
import { env } from '../config/env';

export interface QrPayload {
  ticketCode: string;
  eventId: string;
  registrationId: string;
}

/**
 * Generates an HMAC-SHA256 signed token for a ticket so QR payloads cannot be forged.
 */
export function signQrToken(payload: QrPayload): string {
  const data = `${payload.ticketCode}.${payload.eventId}.${payload.registrationId}`;
  const sig = crypto.createHmac('sha256', env.qrSecret).update(data).digest('hex');
  return `${data}.${sig}`;
}

/**
 * Verifies the HMAC signature of a scanned QR token and returns parsed fields if valid.
 */
export function verifyQrToken(token: string): QrPayload | null {
  const parts = token.trim().split('.');
  if (parts.length !== 4) return null;
  const [ticketCode, eventId, registrationId, sig] = parts;
  const data = `${ticketCode}.${eventId}.${registrationId}`;
  const expected = crypto.createHmac('sha256', env.qrSecret).update(data).digest('hex');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  return { ticketCode, eventId, registrationId };
}

export async function generateQrDataUrl(qrToken: string): Promise<string> {
  return QRCode.toDataURL(qrToken, {
    width: 280,
    margin: 2,
    color: {
      dark: '#0F172A',
      light: '#FFFFFF',
    },
  });
}

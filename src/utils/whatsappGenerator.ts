import type { RequestPayload } from '../types/proforma';
import { normalizeDigits } from './formatters';
import { buildFullRequestText } from './requestGenerator';

export function normalizeWhatsAppPhone(rawPhone: string): string {
  const digits = normalizeDigits(rawPhone).replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0098')) return digits.slice(2);
  if (digits.startsWith('98')) return digits;
  if (digits.startsWith('09') && digits.length === 11) {
    return `98${digits.slice(1)}`;
  }
  return digits;
}

export function buildWhatsAppMessage(payload: RequestPayload): string {
  return buildFullRequestText(payload);
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const normalizedPhone = normalizeWhatsAppPhone(phone);
  if (!normalizedPhone) return '';
  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`;
}

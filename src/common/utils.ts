export function normalizeIndianPhoneNumber(phoneNumber: string): string {
  const digitsOnly = phoneNumber.replace(/\D/g, '');

  if (digitsOnly.length === 10) {
    return `+91${digitsOnly}`;
  }

  if (digitsOnly.length === 12 && digitsOnly.startsWith('91')) {
    return `+${digitsOnly}`;
  }

  if (phoneNumber.startsWith('+91') && /^\+91[6-9]\d{9}$/.test(phoneNumber)) {
    return phoneNumber;
  }

  throw new Error('Invalid Indian phone number');
}

export function generateOtp(length = 6): string {
  return Array.from({ length }, () => Math.floor(Math.random() * 10)).join('');
}

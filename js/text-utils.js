export function normalizeAZ(text) {
  if (typeof text !== 'string') {
    throw new TypeError('text must be a string');
  }

  return text.toUpperCase().replace(/[^A-Z]/g, '');
}

export function textToBytes(text) {
  if (typeof text !== 'string') {
    throw new TypeError('text must be a string');
  }
  return new TextEncoder().encode(text);
}

export function bytesToText(bytes) {
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

export function bytesToHex(bytes) {
  if (!(bytes instanceof Uint8Array)) {
    throw new TypeError('bytes must be a Uint8Array');
  }
  const hex = new Array(bytes.length);
  for (let index = 0; index < bytes.length; index += 1) {
    hex[index] = bytes[index].toString(16).padStart(2, '0');
  }
  return hex.join('');
}

export function hexToBytes(hex) {
  if (typeof hex !== 'string' || hex.length % 2 !== 0 || !/^[\da-f]*$/i.test(hex)) {
    throw new Error('Format heksadesimal tidak valid');
  }

  return Uint8Array.from(
    { length: hex.length / 2 },
    (_, index) => Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16),
  );
}

export function isTextBytes(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.includes(0)) {
    return false;
  }

  try {
    bytesToText(bytes);
    return true;
  } catch (error) {
    if (error instanceof TypeError) {
      return false;
    }
    throw error;
  }
}

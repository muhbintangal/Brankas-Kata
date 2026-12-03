import { textToBytes } from '../text-utils.js';
import { mod } from '../math/mod26.js';

const extendedVigenere = {
  id: 'extended-vigenere',
  label: 'Extended Vigenère',
  alphabet: 256,
  keyFields: [{ name: 'key', label: 'Kunci', type: 'text' }],
  validateKey(rawKey) {
    const keyText = rawKey.key ?? '';
    const key = textToBytes(keyText);
    return key.length > 0
      ? { ok: true, key }
      : { ok: false, message: 'Kunci wajib diisi' };
  },
  encrypt(input, key) {
    return transform(input, key, 1);
  },
  decrypt(input, key) {
    return transform(input, key, -1);
  },
};

function transform(input, key, direction) {
  const bytes = input instanceof Uint8Array ? input : textToBytes(input);
  if (key.length === 0) {
    throw new Error('Kunci wajib diisi');
  }

  return Uint8Array.from(
    bytes,
    (byte, index) => mod(byte + direction * key[mod(index, key.length)], 256),
  );
}

export default extendedVigenere;

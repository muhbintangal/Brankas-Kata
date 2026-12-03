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
  *steps(input, key, mode) {
    const bytes = input instanceof Uint8Array ? input : textToBytes(input);
    if (key.length === 0) {
      throw new Error('Kunci wajib diisi');
    }

    const direction = mode === 'encrypt' ? 1 : -1;
    for (let index = 0; index < bytes.length; index += 1) {
      const value = bytes[index];
      const keyByte = key[index % key.length];
      const result = mod(value + direction * keyByte, 256);
      const byteHex = value.toString(16).padStart(2, '0');
      const keyHex = keyByte.toString(16).padStart(2, '0');
      const resultHex = result.toString(16).padStart(2, '0');

      yield mode === 'encrypt'
        ? `${index + 1}. ${byteHex} + ${keyHex} mod 256 = ${resultHex}`
        : `${index + 1}. ${byteHex} - ${keyHex} mod 256 = ${resultHex}`;
    }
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

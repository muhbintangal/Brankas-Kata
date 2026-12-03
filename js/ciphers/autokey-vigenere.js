import { normalizeAZ } from '../text-utils.js';
import { mod } from '../math/mod26.js';

const autokeyVigenere = {
  id: 'autokey-vigenere',
  label: 'Auto-Key Vigenère',
  alphabet: 26,
  keyFields: [{ name: 'key', label: 'Kunci', type: 'text' }],
  validateKey(rawKey) {
    const key = normalizeAZ(rawKey.key ?? '');
    return key
      ? { ok: true, key }
      : { ok: false, message: 'Kunci harus mengandung huruf A–Z' };
  },
  encrypt(input, key) {
    const text = normalizeAZ(input);
    return [...text]
      .map((letter, index) => {
        const plain = letter.charCodeAt(0) - 65;
        const shift = index < key.length
          ? key.charCodeAt(index) - 65
          : text.charCodeAt(index - key.length) - 65;
        return String.fromCharCode(65 + mod(plain + shift, 26));
      })
      .join('');
  },
  decrypt(input, key) {
    const text = normalizeAZ(input);
    const plain = [];

    for (let index = 0; index < text.length; index += 1) {
      const cipher = text.charCodeAt(index) - 65;
      const shift = index < key.length
        ? key.charCodeAt(index) - 65
        : plain[index - key.length];
      plain.push(mod(cipher - shift, 26));
    }

    return plain.map((value) => String.fromCharCode(65 + value)).join('');
  },
};

export default autokeyVigenere;

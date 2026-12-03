import { normalizeAZ } from '../text-utils.js';
import { mod } from '../math/mod26.js';

const EMPTY_KEY_MESSAGE = 'Kunci harus mengandung huruf A–Z';

const vigenere = {
  id: 'vigenere',
  label: 'Vigenère standar',
  alphabet: 26,
  keyFields: [{ name: 'key', label: 'Kunci', type: 'text' }],
  validateKey(rawKey) {
    const key = normalizeAZ(rawKey.key ?? '');
    return key ? { ok: true, key } : { ok: false, message: EMPTY_KEY_MESSAGE };
  },
  encrypt(input, key) {
    return transform(input, key, 1);
  },
  decrypt(input, key) {
    return transform(input, key, -1);
  },
};

function transform(input, key, direction) {
  const text = normalizeAZ(input);
  return [...text]
    .map((letter, index) => {
      const value = letter.charCodeAt(0) - 65;
      const shift = key.charCodeAt(mod(index, key.length)) - 65;
      return String.fromCharCode(65 + mod(value + direction * shift, 26));
    })
    .join('');
}

export default vigenere;

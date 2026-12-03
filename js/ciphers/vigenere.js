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
  *steps(input, key, mode) {
    const text = normalizeAZ(input);
    const direction = mode === 'encrypt' ? 1 : -1;

    for (let index = 0; index < text.length; index += 1) {
      const letter = text[index];
      const value = letter.charCodeAt(0) - 65;
      const keyLetter = key[index % key.length];
      const shift = keyLetter.charCodeAt(0) - 65;
      const result = mod(value + direction * shift, 26);
      const output = String.fromCharCode(65 + result);

      yield mode === 'encrypt'
        ? `${index + 1}. P=${letter}(${value}), K=${keyLetter}(${shift}): C=(${value}+${shift}) mod 26=${result} -> ${output}`
        : `${index + 1}. C=${letter}(${value}), K=${keyLetter}(${shift}): P=(${value}-${shift}) mod 26=${result} -> ${output}`;
    }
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

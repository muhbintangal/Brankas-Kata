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
  *steps(input, key, mode) {
    const text = normalizeAZ(input);
    const plain = [];

    for (let index = 0; index < text.length; index += 1) {
      const letter = text[index];
      const value = letter.charCodeAt(0) - 65;
      const keyValue = index < key.length
        ? key.charCodeAt(index) - 65
        : mode === 'encrypt'
          ? text.charCodeAt(index - key.length) - 65
          : plain[index - key.length];
      const keySource = index < key.length
        ? `K[${index}]=${key[index]}`
        : mode === 'encrypt'
          ? `P[${index - key.length}]=${text[index - key.length]}`
          : `P[${index - key.length}]=${String.fromCharCode(65 + keyValue)}`;

      if (mode === 'encrypt') {
        const cipher = mod(value + keyValue, 26);
        plain.push(value);
        yield `${index + 1}. P=${letter}(${value}), ${keySource}(${keyValue}): C=(${value}+${keyValue}) mod 26=${cipher} -> ${String.fromCharCode(65 + cipher)}`;
      } else {
        const plainValue = mod(value - keyValue, 26);
        plain.push(plainValue);
        yield `${index + 1}. C=${letter}(${value}), ${keySource}(${keyValue}): P=(${value}-${keyValue}) mod 26=${plainValue} -> ${String.fromCharCode(65 + plainValue)}`;
      }
    }
  },
};

export default autokeyVigenere;

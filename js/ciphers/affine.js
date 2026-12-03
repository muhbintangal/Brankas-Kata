import { mod, modInverse, VALID_AFFINE_A } from '../math/mod26.js';
import { normalizeAZ } from '../text-utils.js';

const INVALID_A_MESSAGE = 'Nilai a harus koprima dengan 26 (contoh: 1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25)';

const affine = {
  id: 'affine',
  label: 'Affine',
  alphabet: 26,
  keyFields: [
    { name: 'a', label: 'Nilai a', type: 'number' },
    { name: 'b', label: 'Nilai b', type: 'number' },
  ],
  validateKey(rawKey) {
    const rawA = String(rawKey.a ?? '').trim();
    const rawB = String(rawKey.b ?? '').trim();
    const a = Number(rawA);
    const b = Number(rawB);

    if (!rawA) {
      return { ok: false, message: 'Kunci wajib diisi', field: 'a' };
    }
    if (!Number.isInteger(a) || !VALID_AFFINE_A.includes(a)) {
      return { ok: false, message: INVALID_A_MESSAGE, field: 'a' };
    }
    if (!rawB) {
      return { ok: false, message: 'Kunci wajib diisi', field: 'b' };
    }
    if (!Number.isInteger(b) || b < 0 || b > 25) {
      return { ok: false, message: 'b harus bilangan bulat 0 sampai 25', field: 'b' };
    }

    return { ok: true, key: { a, b } };
  },
  encrypt(input, key) {
    return transform(input, (value) => mod(key.a * value + key.b, 26));
  },
  decrypt(input, key) {
    const inverse = modInverse(key.a);
    if (inverse === null) {
      throw new Error(INVALID_A_MESSAGE);
    }
    return transform(input, (value) => mod(inverse * (value - key.b), 26));
  },
  *steps(input, key, mode) {
    const text = normalizeAZ(input);
    const inverse = mode === 'decrypt' ? modInverse(key.a) : null;
    if (mode === 'decrypt' && inverse === null) {
      throw new Error(INVALID_A_MESSAGE);
    }
    if (mode === 'decrypt') {
      yield `Invers modular: a^-1=${inverse}, karena ${key.a} * ${inverse} mod 26 = 1.`;
    }

    for (let index = 0; index < text.length; index += 1) {
      const letter = text[index];
      const value = letter.charCodeAt(0) - 65;
      const result = mode === 'encrypt'
        ? mod(key.a * value + key.b, 26)
        : mod(inverse * (value - key.b), 26);
      const output = String.fromCharCode(65 + result);

      yield mode === 'encrypt'
        ? `${index + 1}. E(${letter})= (${key.a}*${value}+${key.b}) mod 26=${result} -> ${output}`
        : `${index + 1}. D(${letter})=${inverse}*(${value}-${key.b}) mod 26=${result} -> ${output}`;
    }
  },
};

function transform(input, operation) {
  return [...normalizeAZ(input)]
    .map((letter) => String.fromCharCode(65 + operation(letter.charCodeAt(0) - 65)))
    .join('');
}

export default affine;

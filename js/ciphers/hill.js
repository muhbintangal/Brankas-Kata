import { determinantMod26, gcd, matrixInverseMod26, mod } from '../math/mod26.js';
import { normalizeAZ } from '../text-utils.js';

const hill = {
  id: 'hill',
  label: 'Hill',
  alphabet: 26,
  keyFields: [
    { name: 'n', label: 'Ukuran matriks', type: 'select', options: [2, 3] },
    { name: 'sel', label: 'Matriks kunci', type: 'matrix' },
  ],
  validateKey(rawKey) {
    const size = Number(rawKey.n);
    if (![2, 3].includes(size)
      || !Array.isArray(rawKey.sel)
      || rawKey.sel.length !== size
      || rawKey.sel.some((row) => !Array.isArray(row) || row.length !== size)) {
      return { ok: false, message: 'Pilih ukuran matriks 2×2 atau 3×3', field: 'sel' };
    }

    const matrix = rawKey.sel.map((row) => row.map(Number));
    const hasInvalidCell = rawKey.sel.some((row) => row.some((rawValue) => {
      const value = Number(rawValue);
      return String(rawValue).trim() === ''
        || !Number.isInteger(value)
        || value < 0
        || value > 25;
    }));
    if (hasInvalidCell) {
      return {
        ok: false,
        message: 'Setiap sel matriks harus bilangan bulat 0 sampai 25',
        field: 'sel',
      };
    }

    const determinant = determinantMod26(matrix);
    if (gcd(determinant, 26) !== 1) {
      return {
        ok: false,
        message: 'Matriks tidak invertibel (determinan tidak koprima dengan 26)',
        field: 'sel',
      };
    }

    return { ok: true, key: matrix };
  },
  encrypt(input, key) {
    const size = key.length;
    const text = normalizeAZ(input);
    const padded = text.padEnd(Math.ceil(text.length / size) * size, 'X');
    return transform(padded, key);
  },
  decrypt(input, key) {
    const inverse = matrixInverseMod26(key);
    if (inverse === null) {
      throw new Error('Matriks tidak invertibel (determinan tidak koprima dengan 26)');
    }
    return transform(normalizeAZ(input), inverse);
  },
  *steps(input, key, mode) {
    const size = key.length;
    const normalized = normalizeAZ(input);
    let matrix = key;
    let text = normalized;

    if (mode === 'encrypt') {
      text = normalized.padEnd(Math.ceil(normalized.length / size) * size, 'X');
      if (text !== normalized) {
        yield `Padding: ${normalized} -> ${text} (tambahkan X hingga panjang kelipatan ${size}).`;
      }
    } else {
      matrix = matrixInverseMod26(key);
      if (matrix === null) {
        throw new Error('Matriks tidak invertibel (determinan tidak koprima dengan 26)');
      }
      yield `Matriks invers modulo 26: ${matrix.map((row) => `[${row.join(', ')}]`).join(' ')}`;
    }

    for (let offset = 0; offset < text.length; offset += size) {
      const block = [...text.slice(offset, offset + size)]
        .map((letter) => letter.charCodeAt(0) - 65);
      for (let row = 0; row < size; row += 1) {
        const terms = matrix[row].map((cell, column) => `${cell}*${block[column]}`);
        const sum = matrix[row].reduce((total, cell, column) => total + cell * block[column], 0);
        const value = mod(sum, 26);
        const output = String.fromCharCode(65 + value);
        yield `Blok ${Math.floor(offset / size) + 1}, baris ${row + 1}: (${terms.join(' + ')})=${sum} mod 26=${value} -> ${output}`;
      }
    }
  },
};

function transform(text, matrix) {
  const size = matrix.length;
  const result = [];

  for (let offset = 0; offset < text.length; offset += size) {
    const block = [...text.slice(offset, offset + size)]
      .map((letter) => letter.charCodeAt(0) - 65);
    for (let row = 0; row < size; row += 1) {
      const value = matrix[row].reduce((sum, cell, column) => sum + cell * block[column], 0);
      result.push(String.fromCharCode(65 + mod(value, 26)));
    }
  }

  return result.join('');
}

export default hill;

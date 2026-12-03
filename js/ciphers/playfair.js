import { normalizeAZ } from '../text-utils.js';
import { mod } from '../math/mod26.js';

const ALPHABET = 'ABCDEFGHIKLMNOPQRSTUVWXYZ';

const playfair = {
  id: 'playfair',
  label: 'Playfair',
  alphabet: 26,
  keyFields: [{ name: 'key', label: 'Kunci', type: 'text' }],
  validateKey(rawKey) {
    const key = normalizeAZ(rawKey.key ?? '');
    if (!key) {
      return { ok: false, message: 'Kunci harus mengandung huruf A–Z' };
    }

    return { ok: true, key: createSquare(key) };
  },
  encrypt(input, square) {
    return transform(prepareText(input), square, 1);
  },
  decrypt(input, square) {
    return transform(normalizeAZ(input).replaceAll('J', 'I'), square, -1);
  },
  *steps(input, square, mode) {
    if (!square || square.length !== 25) {
      throw new Error('Kunci Playfair tidak valid');
    }

    const normalized = normalizeAZ(input);
    const merged = normalized.replaceAll('J', 'I');
    const text = mode === 'encrypt' ? prepareText(merged) : merged;
    yield `Tabel kunci (baris per baris): ${square.match(/.{5}/g).join(' ')}`;
    if (merged !== normalized) {
      yield `Penggabungan huruf: ${normalized} -> ${merged} (J menjadi I).`;
    }
    if (mode === 'encrypt' && text !== merged) {
      yield `Persiapan digraf: ${merged} -> ${text} (sisipkan atau tambahkan X bila perlu).`;
    }

    for (let index = 0; index < text.length; index += 2) {
      const first = text[index];
      const second = text[index + 1];
      const firstIndex = square.indexOf(first);
      const secondIndex = square.indexOf(second);
      if (firstIndex < 0 || secondIndex < 0) {
        continue;
      }

      const firstRow = Math.floor(firstIndex / 5);
      const firstColumn = mod(firstIndex, 5);
      const secondRow = Math.floor(secondIndex / 5);
      const secondColumn = mod(secondIndex, 5);
      const direction = mode === 'encrypt' ? 1 : -1;
      let output;
      let rule;

      if (firstRow === secondRow) {
        rule = 'baris sama';
        output = square[firstRow * 5 + mod(firstColumn + direction, 5)]
          + square[secondRow * 5 + mod(secondColumn + direction, 5)];
      } else if (firstColumn === secondColumn) {
        rule = 'kolom sama';
        output = square[mod(firstRow + direction, 5) * 5 + firstColumn]
          + square[mod(secondRow + direction, 5) * 5 + secondColumn];
      } else {
        rule = 'persegi panjang';
        output = square[firstRow * 5 + secondColumn]
          + square[secondRow * 5 + firstColumn];
      }

      yield `${index / 2 + 1}. ${first}${second} (${rule}) -> ${output}.`;
    }
  },
};

export function createSquare(key) {
  const letters = [...normalizeAZ(key).replaceAll('J', 'I')];
  return [...new Set([...letters, ...ALPHABET])].join('').slice(0, 25);
}

export function prepareText(input) {
  const text = normalizeAZ(input).replaceAll('J', 'I');
  const pairs = [];

  for (let index = 0; index < text.length;) {
    const first = text[index];
    const second = text[index + 1];
    pairs.push(first);

    if (!second) {
      pairs.push('X');
      index += 1;
    } else if (first === second) {
      pairs.push('X');
      index += 1;
    } else {
      pairs.push(second);
      index += 2;
    }
  }

  return pairs.join('');
}

function transform(text, square, direction) {
  if (!square || square.length !== 25) {
    throw new Error('Kunci Playfair tidak valid');
  }

  let result = '';
  for (let index = 0; index < text.length; index += 2) {
    const firstIndex = square.indexOf(text[index]);
    const secondIndex = square.indexOf(text[index + 1]);
    if (firstIndex < 0 || secondIndex < 0) {
      continue;
    }

    const firstRow = Math.floor(firstIndex / 5);
    const firstColumn = mod(firstIndex, 5);
    const secondRow = Math.floor(secondIndex / 5);
    const secondColumn = mod(secondIndex, 5);

    if (firstRow === secondRow) {
      result += square[firstRow * 5 + mod(firstColumn + direction, 5)];
      result += square[secondRow * 5 + mod(secondColumn + direction, 5)];
    } else if (firstColumn === secondColumn) {
      result += square[mod(firstRow + direction, 5) * 5 + firstColumn];
      result += square[mod(secondRow + direction, 5) * 5 + secondColumn];
    } else {
      result += square[firstRow * 5 + secondColumn];
      result += square[secondRow * 5 + firstColumn];
    }
  }

  return result;
}

export default playfair;

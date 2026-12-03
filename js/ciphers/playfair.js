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

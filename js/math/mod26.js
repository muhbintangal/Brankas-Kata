export const VALID_AFFINE_A = Object.freeze([1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25]);

export function mod(value, modulus) {
  assertInteger(value, 'value');
  assertInteger(modulus, 'modulus');

  if (modulus <= 0) {
    throw new RangeError('modulus must be a positive integer');
  }

  const remainder = value % modulus;
  return remainder < 0 ? remainder + modulus : remainder;
}

export function gcd(first, second) {
  assertInteger(first, 'first');
  assertInteger(second, 'second');

  let a = Math.abs(first);
  let b = Math.abs(second);

  while (b !== 0) {
    [a, b] = [b, a % b];
  }

  return a;
}

export function modInverse(value, modulus = 26) {
  assertInteger(value, 'value');
  assertInteger(modulus, 'modulus');

  if (modulus <= 0) {
    throw new RangeError('modulus must be a positive integer');
  }

  let oldR = mod(value, modulus);
  let remainder = modulus;
  let oldCoefficient = 1;
  let coefficient = 0;

  while (remainder !== 0) {
    const quotient = Math.floor(oldR / remainder);
    [oldR, remainder] = [remainder, oldR - quotient * remainder];
    [oldCoefficient, coefficient] = [
      coefficient,
      oldCoefficient - quotient * coefficient,
    ];
  }

  return oldR === 1 ? mod(oldCoefficient, modulus) : null;
}

export function determinantMod26(matrix) {
  const normalized = normalizeMatrix(matrix);
  return mod(determinant(normalized), 26);
}

export function matrixInverseMod26(matrix) {
  const normalized = normalizeMatrix(matrix);
  const size = normalized.length;
  const determinantValue = mod(determinant(normalized), 26);
  const determinantInverse = modInverse(determinantValue);

  if (determinantInverse === null) {
    return null;
  }

  const cofactors = normalized.map((row, rowIndex) =>
    row.map((_, columnIndex) => {
      const minor = normalized
        .filter((_, index) => index !== rowIndex)
        .map((minorRow) => minorRow.filter((__, index) => index !== columnIndex));
      const sign = (rowIndex + columnIndex) % 2 === 0 ? 1 : -1;

      return mod(sign * determinant(minor), 26);
    }),
  );

  return Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, column) =>
      mod(cofactors[column][row] * determinantInverse, 26),
    ),
  );
}

function assertInteger(value, name) {
  if (!Number.isSafeInteger(value)) {
    throw new TypeError(`${name} must be a safe integer`);
  }
}

function normalizeMatrix(matrix) {
  if (!Array.isArray(matrix) || ![2, 3].includes(matrix.length)) {
    throw new TypeError('matrix must be a 2x2 or 3x3 array');
  }

  const size = matrix.length;

  return matrix.map((row, rowIndex) => {
    if (!Array.isArray(row) || row.length !== size) {
      throw new TypeError('matrix must be square');
    }

    return row.map((value, columnIndex) => {
      if (!Number.isSafeInteger(value)) {
        throw new TypeError(`matrix[${rowIndex}][${columnIndex}] must be a safe integer`);
      }

      return mod(value, 26);
    });
  });
}

function determinant(matrix) {
  if (matrix.length === 1) {
    return matrix[0][0];
  }

  if (matrix.length === 2) {
    return matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0];
  }

  return (
    matrix[0][0] * (matrix[1][1] * matrix[2][2] - matrix[1][2] * matrix[2][1])
    - matrix[0][1] * (matrix[1][0] * matrix[2][2] - matrix[1][2] * matrix[2][0])
    + matrix[0][2] * (matrix[1][0] * matrix[2][1] - matrix[1][1] * matrix[2][0])
  );
}

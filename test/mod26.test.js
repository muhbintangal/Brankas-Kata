import { describe, expect, it } from 'vitest';
import {
  VALID_AFFINE_A,
  determinantMod26,
  gcd,
  matrixInverseMod26,
  mod,
  modInverse,
} from '../js/math/mod26.js';

describe('mod', () => {
  it('always returns a non-negative remainder', () => {
    expect(mod(-1, 26)).toBe(25);
    expect(mod(27, 26)).toBe(1);
  });
});

describe('gcd', () => {
  it('computes the non-negative greatest common divisor', () => {
    expect(gcd(26, 15)).toBe(1);
    expect(gcd(-26, 0)).toBe(26);
  });
});

describe('modInverse', () => {
  it('returns a modular inverse when one exists', () => {
    expect(modInverse(5)).toBe(21);
    expect(modInverse(-5)).toBe(5);
  });

  it('returns null when no modular inverse exists', () => {
    expect(modInverse(2)).toBeNull();
  });
});

describe('determinantMod26', () => {
  it('calculates determinants modulo 26 for 2x2 and 3x3 matrices', () => {
    expect(determinantMod26([[1, 2], [3, 4]])).toBe(24);
    expect(determinantMod26([[6, 24, 1], [13, 16, 10], [20, 17, 15]])).toBe(25);
  });
});

describe('matrixInverseMod26', () => {
  it('returns an inverse for an invertible matrix', () => {
    const matrix = [[3, 3], [2, 5]];
    const inverse = [[15, 17], [20, 9]];

    expect(matrixInverseMod26(matrix)).toEqual(inverse);
  });

  it('returns an inverse for an invertible 3x3 matrix', () => {
    const matrix = [[6, 24, 1], [13, 16, 10], [20, 17, 15]];
    const inverse = [[8, 5, 10], [21, 8, 21], [21, 12, 8]];

    expect(matrixInverseMod26(matrix)).toEqual(inverse);
  });

  it('returns null for singular matrices', () => {
    expect(matrixInverseMod26([[2, 4], [6, 8]])).toBeNull();
  });

  it('returns null when the determinant has no inverse modulo 26', () => {
    expect(matrixInverseMod26([[2, 0], [0, 1]])).toBeNull();
  });
});

describe('VALID_AFFINE_A', () => {
  it('contains exactly the values coprime with 26', () => {
    expect(VALID_AFFINE_A).toEqual([1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25]);
  });
});

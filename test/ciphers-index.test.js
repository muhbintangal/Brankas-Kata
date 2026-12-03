import { describe, expect, it } from 'vitest';
import ciphers, { getCipher } from '../js/ciphers/index.js';

describe('cipher registry', () => {
  it('exposes all six cipher modules through the common interface', () => {
    expect(ciphers).toHaveLength(6);
    for (const cipher of ciphers) {
      expect(cipher).toEqual(expect.objectContaining({
        validateKey: expect.any(Function),
        encrypt: expect.any(Function),
        decrypt: expect.any(Function),
        steps: expect.any(Function),
        keyFields: expect.any(Array),
      }));
      expect(getCipher(cipher.id)).toBe(cipher);
    }
  });

  it('reports an unknown cipher id', () => {
    expect(() => getCipher('unknown')).toThrow('Cipher tidak dikenal: unknown');
  });
});

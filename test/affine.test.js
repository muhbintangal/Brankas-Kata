import { describe, expect, it } from 'vitest';
import affine from '../js/ciphers/affine.js';

describe('Affine', () => {
  it('passes the standard vector and decrypts it', () => {
    const { key } = affine.validateKey({ a: '5', b: '8' });
    const encrypted = affine.encrypt('AFFINECIPHER', key);

    expect(encrypted).toBe('IHHWVCSWFRCP');
    expect(affine.decrypt(encrypted, key)).toBe('AFFINECIPHER');
  });

  it('rejects a that is not coprime with 26 and invalid b values', () => {
    expect(affine.validateKey({ a: '2', b: '8' })).toMatchObject({ ok: false, field: 'a' });
    expect(affine.validateKey({ a: '5', b: '26' })).toMatchObject({ ok: false, field: 'b' });
    expect(affine.validateKey({ a: '5', b: '' })).toMatchObject({
      ok: false,
      message: 'Kunci wajib diisi',
      field: 'b',
    });
  });
});

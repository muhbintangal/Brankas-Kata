import { describe, expect, it } from 'vitest';
import hill from '../js/ciphers/hill.js';

describe('Hill', () => {
  it('passes the standard 3x3 encryption vector and round-trips', () => {
    const result = hill.validateKey({
      n: '3',
      sel: [['6', '24', '1'], ['13', '16', '10'], ['20', '17', '15']],
    });

    expect(result.ok).toBe(true);
    const encrypted = hill.encrypt('ACT', result.key);
    expect(encrypted).toBe('POH');
    expect(hill.decrypt(encrypted, result.key)).toBe('ACT');
  });

  it('retains X padding after decrypting a padded 2x2 block', () => {
    const result = hill.validateKey({ n: '2', sel: [['3', '3'], ['2', '5']] });
    const encrypted = hill.encrypt('A', result.key);
    expect(hill.decrypt(encrypted, result.key)).toBe('AX');
  });

  it('rejects singular matrices and invalid cells', () => {
    expect(hill.validateKey({ n: '2', sel: [['2', '4'], ['6', '8']] })).toMatchObject({
      ok: false,
      message: 'Matriks tidak invertibel (determinan tidak koprima dengan 26)',
    });
    expect(hill.validateKey({ n: '2', sel: [['26', '1'], ['1', '1']] })).toMatchObject({
      ok: false,
      message: 'Setiap sel matriks harus bilangan bulat 0 sampai 25',
    });
  });

  it('explains matrix-vector products for encryption and decryption', () => {
    const { key } = hill.validateKey({ n: '2', sel: [['3', '3'], ['2', '5']] });
    const encryption = [...hill.steps('AB', key, 'encrypt')].join('\n');
    const decryption = [...hill.steps('DF', key, 'decrypt')].join('\n');

    expect(encryption).toContain('3 mod 26=3 -> D');
    expect(decryption).toContain('Matriks invers modulo 26: [15, 17] [20, 9]');
    expect(decryption).toContain('130 mod 26=0 -> A');
  });
});

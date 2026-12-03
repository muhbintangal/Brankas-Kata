import { describe, expect, it } from 'vitest';
import vigenere from '../js/ciphers/vigenere.js';

describe('Vigenère standar', () => {
  it('passes the standard encryption vector and decrypts it', () => {
    const { key } = vigenere.validateKey({ key: 'LEMON' });
    const encrypted = vigenere.encrypt('ATTACKATDAWN', key);

    expect(encrypted).toBe('LXFOPVEFRNHR');
    expect(vigenere.decrypt(encrypted, key)).toBe('ATTACKATDAWN');
  });

  it('normalizes message and key to A-Z', () => {
    const result = vigenere.validateKey({ key: 'le mon 123' });
    expect(result).toMatchObject({ ok: true, key: 'LEMON' });
    expect(vigenere.encrypt('Attack at dawn!', result.key)).toBe('LXFOPVEFRNHR');
  });

  it('rejects a key without A-Z letters', () => {
    expect(vigenere.validateKey({ key: '123 !' }).ok).toBe(false);
  });

  it('explains each character calculation for encryption and decryption', () => {
    const { key } = vigenere.validateKey({ key: 'BC' });
    const encryptionSteps = [...vigenere.steps('AB', key, 'encrypt')].join('\n');
    const decryptionSteps = [...vigenere.steps('BD', key, 'decrypt')].join('\n');

    expect(encryptionSteps).toContain('P=A(0), K=B(1)');
    expect(encryptionSteps).toContain('C=(0+1) mod 26=1 -> B');
    expect(decryptionSteps).toContain('C=D(3), K=C(2)');
    expect(decryptionSteps).toContain('P=(3-2) mod 26=1 -> B');
  });
});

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
});

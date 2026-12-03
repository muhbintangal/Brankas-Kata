import { describe, expect, it } from 'vitest';
import playfair, { prepareText } from '../js/ciphers/playfair.js';

describe('Playfair', () => {
  it('inserts X between repeated letters and pads odd-length text', () => {
    expect(prepareText('BALLOON')).toBe('BALXLOON');
    expect(prepareText('JAZ')).toBe('IAZX');
  });

  it('handles same-row, same-column, and rectangle pairs', () => {
    const { key } = playfair.validateKey({ key: 'MONARCHY' });
    expect(playfair.encrypt('MO', key)).toBe('ON');
    expect(playfair.encrypt('MC', key)).toBe('CE');
    expect(playfair.encrypt('MH', key)).toBe('OC');
  });

  it('round-trips prepared text without removing padding', () => {
    const { key } = playfair.validateKey({ key: 'MONARCHY' });
    const encrypted = playfair.encrypt('INSTRUMENTS', key);
    expect(encrypted).toBe('GATLMZCLRQXA');
    expect(playfair.decrypt(encrypted, key)).toBe('INSTRUMENTSX');
  });

  it('explains the digraph rule used for encryption and decryption', () => {
    const { key } = playfair.validateKey({ key: 'MONARCHY' });
    const encryption = [...playfair.steps('MO', key, 'encrypt')].join('\n');
    const decryption = [...playfair.steps('ON', key, 'decrypt')].join('\n');

    expect(encryption).toContain('MO (baris sama) -> ON');
    expect(decryption).toContain('ON (baris sama) -> MO');
  });
});

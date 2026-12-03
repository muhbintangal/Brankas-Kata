import affine from './affine.js';
import autokeyVigenere from './autokey-vigenere.js';
import extendedVigenere from './extended-vigenere.js';
import hill from './hill.js';
import playfair from './playfair.js';
import vigenere from './vigenere.js';

export const ciphers = [
  vigenere,
  autokeyVigenere,
  extendedVigenere,
  playfair,
  affine,
  hill,
];

export function getCipher(id) {
  const cipher = ciphers.find((item) => item.id === id);
  if (!cipher) {
    throw new Error(`Cipher tidak dikenal: ${id}`);
  }
  return cipher;
}

export default ciphers;

import { affine, autokey, caesar, columnar, multiplicative, playfair, railFence, vigenere } from './classical.js';
import { aes, des, rsa } from './modern.js';

export const algorithms = [
  {
    id: 'caesar', name: 'Caesar Cipher', shortName: 'Caesar', category: 'Classical Substitution', level: 'Beginner', status: 'Educational',
    description: 'Shifts every alphabetic character by a fixed number of positions.', defaultKey: '3', keyHint: 'Shift value, e.g. 3', run: caesar,
  },
  {
    id: 'multiplicative', name: 'Multiplicative Cipher', shortName: 'Multiply', category: 'Classical Substitution', level: 'Beginner', status: 'Educational',
    description: 'Multiplies each letter index by a key that is relatively prime to 26.', defaultKey: '5', keyHint: 'Valid key, e.g. 5', run: multiplicative,
  },
  {
    id: 'affine', name: 'Affine Cipher', shortName: 'Affine', category: 'Classical Substitution', level: 'Intermediate', status: 'Educational',
    description: 'Combines multiplicative and additive substitution using E(x)=(ax+b) mod 26.', defaultKey: '5,8', keyHint: 'a,b — e.g. 5,8', run: affine,
  },
  {
    id: 'playfair', name: 'Playfair Cipher', shortName: 'Playfair', category: 'Classical Substitution', level: 'Intermediate', status: 'Educational',
    description: 'Encrypts letter pairs using a 5×5 keyword matrix.', defaultKey: 'MONARCHY', keyHint: 'Keyword, e.g. MONARCHY', run: playfair,
  },
  {
    id: 'autokey', name: 'Autokey Cipher', shortName: 'Autokey', category: 'Polyalphabetic', level: 'Intermediate', status: 'Educational',
    description: 'Extends an initial keyword with plaintext to create a non-repeating keystream.', defaultKey: 'QUEENLY', keyHint: 'Initial keyword', run: autokey,
  },
  {
    id: 'vigenere', name: 'Vigenère Cipher', shortName: 'Vigenère', category: 'Polyalphabetic', level: 'Intermediate', status: 'Educational',
    description: 'Uses a repeating keyword to apply a different Caesar shift to each letter.', defaultKey: 'LEMON', keyHint: 'Repeating keyword', run: vigenere,
  },
  {
    id: 'railfence', name: 'Rail Fence Cipher', shortName: 'Rail Fence', category: 'Transposition', level: 'Beginner', status: 'Educational',
    description: 'Writes text in a zigzag across rails and reads the rails row by row.', defaultKey: '3', keyHint: 'Number of rails', run: railFence,
  },
  {
    id: 'columnar', name: 'Columnar Transposition', shortName: 'Columnar', category: 'Transposition', level: 'Intermediate', status: 'Educational',
    description: 'Writes text into rows and reads columns according to the alphabetical keyword order.', defaultKey: 'ZEBRA', keyHint: 'Column keyword', run: columnar,
  },
  {
    id: 'des', name: 'DES', shortName: 'DES', category: 'Modern Symmetric', level: 'Advanced', status: 'Legacy',
    description: 'A 16-round Feistel block cipher included only to understand historical cryptography.', defaultKey: 'course-key', keyHint: 'Educational passphrase', run: des,
  },
  {
    id: 'aes', name: 'AES', shortName: 'AES', category: 'Modern Symmetric', level: 'Advanced', status: 'Modern',
    description: 'A modern symmetric block cipher used to demonstrate secure encrypted communication.', defaultKey: 'strong-class-key', keyHint: 'Shared passphrase', run: aes,
  },
  {
    id: 'rsa', name: 'RSA', shortName: 'RSA', category: 'Asymmetric', level: 'Advanced', status: 'Modern Concept',
    description: 'Demonstrates public-key encryption using small educational prime numbers.', defaultKey: '61,53,17', keyHint: 'p,q,e — e.g. 61,53,17', run: rsa,
  },
];

export const algorithmMap = Object.fromEntries(algorithms.map((algorithm) => [algorithm.id, algorithm]));

export function executeAlgorithm(id, text, key, mode = 'encrypt') {
  const algorithm = algorithmMap[id];
  if (!algorithm) throw new Error('Unknown algorithm.');
  return algorithm.run(text, key, mode === 'decrypt');
}

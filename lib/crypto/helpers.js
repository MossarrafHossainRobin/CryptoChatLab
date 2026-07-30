export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function mod(value, divisor) {
  return ((value % divisor) + divisor) % divisor;
}

export function gcd(a, b) {
  let x = Math.abs(Number(a));
  let y = Math.abs(Number(b));
  while (y) [x, y] = [y, x % y];
  return x;
}

export function modInverse(a, m) {
  const normalized = mod(Number(a), Number(m));
  for (let x = 1; x < m; x += 1) {
    if (mod(normalized * x, m) === 1) return x;
  }
  return null;
}

export function letterIndex(char) {
  return ALPHABET.indexOf(char.toUpperCase());
}

export function preserveCase(source, replacement) {
  return source === source.toLowerCase() ? replacement.toLowerCase() : replacement;
}

export function mapLetters(text, mapper) {
  let letterPosition = 0;
  return Array.from(String(text || '')).map((char) => {
    const index = letterIndex(char);
    if (index < 0) return char;
    const mapped = mapper(index, letterPosition, char);
    letterPosition += 1;
    return preserveCase(char, ALPHABET[mod(mapped, 26)]);
  }).join('');
}

export function onlyLetters(text) {
  return String(text || '').toUpperCase().replace(/[^A-Z]/g, '');
}

export function parseTwoNumbers(key, defaults = [5, 8]) {
  const values = String(key || '')
    .split(/[,:\s]+/)
    .filter(Boolean)
    .map(Number);
  return [Number.isFinite(values[0]) ? values[0] : defaults[0], Number.isFinite(values[1]) ? values[1] : defaults[1]];
}

export function cleanKeyword(key, fallback = 'KEY') {
  return onlyLetters(key) || fallback;
}

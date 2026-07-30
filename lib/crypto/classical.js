import {
  ALPHABET,
  cleanKeyword,
  gcd,
  letterIndex,
  mapLetters,
  mod,
  modInverse,
  onlyLetters,
  parseTwoNumbers,
} from './helpers.js';

export function caesar(text, key, decrypt = false) {
  const shift = mod(Number.parseInt(key, 10) || 0, 26) * (decrypt ? -1 : 1);
  const steps = [];
  const output = mapLetters(text, (index, position, char) => {
    const result = mod(index + shift, 26);
    if (steps.length < 16) {
      steps.push(`${char.toUpperCase()} (${index}) ${decrypt ? '−' : '+'} ${Math.abs(shift)} → ${ALPHABET[result]} (${result})`);
    }
    return result;
  });
  return { output, steps, formula: decrypt ? 'D(x) = (x − k) mod 26' : 'E(x) = (x + k) mod 26' };
}

export function multiplicative(text, key, decrypt = false) {
  const a = mod(Number.parseInt(key, 10) || 5, 26);
  if (gcd(a, 26) !== 1) throw new Error('The key must be relatively prime to 26. Try 3, 5, 7, 9, 11, 15, 17, 19, 21, 23 or 25.');
  const inverse = modInverse(a, 26);
  const factor = decrypt ? inverse : a;
  const steps = [];
  const output = mapLetters(text, (index, position, char) => {
    const result = mod(index * factor, 26);
    if (steps.length < 16) steps.push(`${char.toUpperCase()} (${index}) × ${factor} mod 26 → ${ALPHABET[result]} (${result})`);
    return result;
  });
  return { output, steps, formula: decrypt ? `D(y) = ${inverse}y mod 26` : `E(x) = ${a}x mod 26` };
}

export function affine(text, key, decrypt = false) {
  const [rawA, rawB] = parseTwoNumbers(key, [5, 8]);
  const a = mod(rawA, 26);
  const b = mod(rawB, 26);
  if (gcd(a, 26) !== 1) throw new Error('Affine key a must be relatively prime to 26. Example: 5,8.');
  const inverse = modInverse(a, 26);
  const steps = [];
  const output = mapLetters(text, (index, position, char) => {
    const result = decrypt ? mod(inverse * (index - b), 26) : mod(a * index + b, 26);
    if (steps.length < 16) {
      steps.push(decrypt
        ? `${char.toUpperCase()} (${index}): ${inverse} × (${index} − ${b}) mod 26 → ${ALPHABET[result]}`
        : `${char.toUpperCase()} (${index}): (${a} × ${index} + ${b}) mod 26 → ${ALPHABET[result]}`);
    }
    return result;
  });
  return { output, steps, formula: decrypt ? `D(y) = ${inverse}(y − ${b}) mod 26` : `E(x) = (${a}x + ${b}) mod 26` };
}

export function vigenere(text, key, decrypt = false) {
  const keyword = cleanKeyword(key);
  const steps = [];
  const output = mapLetters(text, (index, position, char) => {
    const keyChar = keyword[position % keyword.length];
    const shift = letterIndex(keyChar);
    const result = mod(index + (decrypt ? -shift : shift), 26);
    if (steps.length < 16) steps.push(`${char.toUpperCase()} ${decrypt ? '−' : '+'} ${keyChar}(${shift}) → ${ALPHABET[result]}`);
    return result;
  });
  return { output, steps, formula: decrypt ? 'Pᵢ = (Cᵢ − Kᵢ) mod 26' : 'Cᵢ = (Pᵢ + Kᵢ) mod 26' };
}

export function autokey(text, key, decrypt = false) {
  const keyword = cleanKeyword(key);
  const letters = onlyLetters(text);
  const outputLetters = [];
  const steps = [];

  for (let i = 0; i < letters.length; i += 1) {
    const inputIndex = letterIndex(letters[i]);
    let keyChar;
    if (i < keyword.length) keyChar = keyword[i];
    else keyChar = decrypt ? outputLetters[i - keyword.length] : letters[i - keyword.length];
    const shift = letterIndex(keyChar);
    const result = mod(inputIndex + (decrypt ? -shift : shift), 26);
    const resultChar = ALPHABET[result];
    outputLetters.push(resultChar);
    if (steps.length < 18) steps.push(`${letters[i]} ${decrypt ? '−' : '+'} ${keyChar} → ${resultChar}`);
  }

  return {
    output: outputLetters.join(''),
    steps,
    formula: decrypt ? 'Plaintext rebuilds the keystream during decryption' : 'Keystream = keyword + plaintext',
  };
}

function buildPlayfairMatrix(key) {
  const source = `${cleanKeyword(key).replace(/J/g, 'I')}ABCDEFGHIKLMNOPQRSTUVWXYZ`;
  const seen = new Set();
  const chars = [];
  for (const char of source) {
    if (!seen.has(char)) {
      seen.add(char);
      chars.push(char);
    }
  }
  const matrix = Array.from({ length: 5 }, (_, row) => chars.slice(row * 5, row * 5 + 5));
  const positions = {};
  matrix.forEach((row, r) => row.forEach((char, c) => { positions[char] = [r, c]; }));
  return { matrix, positions };
}

function playfairPairs(text, decrypt) {
  const clean = onlyLetters(text).replace(/J/g, 'I');
  if (decrypt) {
    const padded = clean.length % 2 ? `${clean}X` : clean;
    return padded.match(/.{1,2}/g) || [];
  }
  const pairs = [];
  let i = 0;
  while (i < clean.length) {
    const a = clean[i];
    const b = clean[i + 1];
    if (!b) {
      pairs.push(`${a}X`);
      i += 1;
    } else if (a === b) {
      pairs.push(`${a}X`);
      i += 1;
    } else {
      pairs.push(`${a}${b}`);
      i += 2;
    }
  }
  return pairs;
}

export function playfair(text, key, decrypt = false) {
  const { matrix, positions } = buildPlayfairMatrix(key);
  const pairs = playfairPairs(text, decrypt);
  const direction = decrypt ? -1 : 1;
  const steps = [];
  const output = pairs.map((pair) => {
    const [a, b] = pair;
    const [ra, ca] = positions[a];
    const [rb, cb] = positions[b];
    let outA;
    let outB;
    let rule;
    if (ra === rb) {
      outA = matrix[ra][mod(ca + direction, 5)];
      outB = matrix[rb][mod(cb + direction, 5)];
      rule = 'same row';
    } else if (ca === cb) {
      outA = matrix[mod(ra + direction, 5)][ca];
      outB = matrix[mod(rb + direction, 5)][cb];
      rule = 'same column';
    } else {
      outA = matrix[ra][cb];
      outB = matrix[rb][ca];
      rule = 'rectangle';
    }
    steps.push(`${pair} → ${outA}${outB} (${rule})`);
    return `${outA}${outB}`;
  }).join('');

  return { output, steps, matrix, pairs, formula: 'Digraph substitution using a 5×5 key matrix' };
}

export function railFence(text, key, decrypt = false) {
  const rails = Math.max(2, Number.parseInt(key, 10) || 3);
  const input = String(text || '');
  if (rails >= input.length) return { output: input, steps: ['Message is shorter than the rail depth.'], grid: [input] };

  const pattern = [];
  let row = 0;
  let direction = 1;
  for (let i = 0; i < input.length; i += 1) {
    pattern.push(row);
    if (row === 0) direction = 1;
    if (row === rails - 1) direction = -1;
    row += direction;
  }

  let output;
  let placed;
  if (!decrypt) {
    placed = Array.from({ length: rails }, () => Array(input.length).fill(''));
    Array.from(input).forEach((char, index) => { placed[pattern[index]][index] = char; });
    output = placed.map((rail) => rail.join('')).join('');
  } else {
    placed = Array.from({ length: rails }, () => Array(input.length).fill(''));
    let cursor = 0;
    for (let r = 0; r < rails; r += 1) {
      for (let i = 0; i < input.length; i += 1) {
        if (pattern[i] === r) placed[r][i] = input[cursor++];
      }
    }
    output = pattern.map((r, index) => placed[r][index]).join('');
  }
  const grid = placed.map((rail) => rail.map((char) => char || '·').join(' '));
  return { output, steps: [`Used ${rails} rails`, decrypt ? 'Read characters following the zigzag path.' : 'Wrote diagonally and read each rail row by row.'], grid };
}

function columnOrder(keyword) {
  return Array.from(keyword).map((char, index) => ({ char, index }))
    .sort((a, b) => a.char.localeCompare(b.char) || a.index - b.index)
    .map((item) => item.index);
}

export function columnar(text, key, decrypt = false) {
  const keyword = cleanKeyword(key, 'ZEBRA');
  const cols = keyword.length;
  const input = String(text || '').replace(/\s+/g, '');
  const order = columnOrder(keyword);

  if (!decrypt) {
    const rows = Math.ceil(input.length / cols);
    const grid = Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => input[r * cols + c] || ''));
    const output = order.map((c) => grid.map((row) => row[c]).join('')).join('');
    return { output, steps: [`Column order: ${order.map((index) => `${keyword[index]}(${index + 1})`).join(' → ')}`, 'Write row-wise, read columns alphabetically by the keyword.'], grid: grid.map((row) => row.map((v) => v || '·').join(' ')) };
  }

  const rows = Math.ceil(input.length / cols);
  const remainder = input.length % cols;
  const columnLengths = Array(cols).fill(Math.floor(input.length / cols));
  if (remainder) {
    for (let c = 0; c < remainder; c += 1) columnLengths[c] += 1;
  }
  const columns = Array(cols).fill('');
  let cursor = 0;
  order.forEach((originalColumn) => {
    const length = columnLengths[originalColumn];
    columns[originalColumn] = input.slice(cursor, cursor + length);
    cursor += length;
  });
  let output = '';
  const grid = [];
  for (let r = 0; r < rows; r += 1) {
    const rowValues = [];
    for (let c = 0; c < cols; c += 1) {
      const char = columns[c][r] || '';
      rowValues.push(char);
      output += char;
    }
    grid.push(rowValues.map((v) => v || '·').join(' '));
  }
  return { output, steps: [`Restored columns using keyword ${keyword}.`, 'Read the reconstructed grid row by row.'], grid };
}

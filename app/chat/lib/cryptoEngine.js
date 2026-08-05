const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function normalizeShift(value) {
  return ((Number(value) % 26) + 26) % 26;
}

function caesarTransform(text, shift) {
  const normalized = normalizeShift(shift);

  return String(text)
    .split("")
    .map((character) => {
      const upper = character.toUpperCase();
      const index = ALPHABET.indexOf(upper);

      if (index === -1) return character;

      const encrypted = ALPHABET[(index + normalized) % 26];
      return character === upper ? encrypted : encrypted.toLowerCase();
    })
    .join("");
}

function normalizeKeyword(keyword) {
  const clean = String(keyword || "CRYPTO")
    .toUpperCase()
    .replace(/[^A-Z]/g, "");

  return clean || "CRYPTO";
}

function vigenereTransform(text, keyword, decrypt = false) {
  const key = normalizeKeyword(keyword);
  let keyIndex = 0;

  return String(text)
    .split("")
    .map((character) => {
      const upper = character.toUpperCase();
      const index = ALPHABET.indexOf(upper);

      if (index === -1) return character;

      const keyShift = ALPHABET.indexOf(key[keyIndex % key.length]);
      const shift = decrypt ? -keyShift : keyShift;
      const output = ALPHABET[(index + shift + 26) % 26];

      keyIndex += 1;
      return character === upper ? output : output.toLowerCase();
    })
    .join("");
}

function buildCaesarSteps(text, shift) {
  const normalized = normalizeShift(shift);
  const useful = String(text).split("").filter((character) => /[a-z]/i.test(character));

  return useful.slice(0, 12).map((character, index) => {
    const plain = character.toUpperCase();
    const cipher = caesarTransform(plain, normalized);

    return {
      index,
      plain,
      operation: `${plain} + ${normalized}`,
      cipher,
    };
  });
}

function buildVigenereSteps(text, keyword) {
  const key = normalizeKeyword(keyword);
  let keyIndex = 0;
  const steps = [];

  for (const character of String(text)) {
    if (!/[a-z]/i.test(character)) continue;
    if (steps.length >= 12) break;

    const plain = character.toUpperCase();
    const keyLetter = key[keyIndex % key.length];
    const cipher = vigenereTransform(plain, keyLetter);

    steps.push({
      index: steps.length,
      plain,
      operation: `${plain} + ${keyLetter}`,
      cipher,
    });

    keyIndex += 1;
  }

  return steps;
}

export function encryptEducationalMessage(text, configuration = {}) {
  const algorithm = configuration.algorithm || "caesar";

  if (algorithm === "vigenere") {
    const keyword = normalizeKeyword(configuration.keyword);
    const ciphertext = vigenereTransform(text, keyword);

    return {
      algorithm,
      algorithmLabel: "Vigenère",
      ciphertext,
      decryptedText: vigenereTransform(ciphertext, keyword, true),
      keyLabel: keyword,
      steps: buildVigenereSteps(text, keyword),
      note: "Educational simulation. This is not end-to-end encryption.",
    };
  }

  const shift = normalizeShift(configuration.shift ?? 3);
  const ciphertext = caesarTransform(text, shift);

  return {
    algorithm: "caesar",
    algorithmLabel: "Caesar",
    ciphertext,
    decryptedText: caesarTransform(ciphertext, -shift),
    keyLabel: `Shift ${shift}`,
    steps: buildCaesarSteps(text, shift),
    note: "Educational simulation. This is not end-to-end encryption.",
  };
}

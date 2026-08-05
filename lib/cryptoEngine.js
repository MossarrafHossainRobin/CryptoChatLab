const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function cleanSecret(value) {
  return (
    String(value || "CRYPTO")
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 24) || "CRYPTO"
  );
}

function secretShift(secret) {
  const total = [...cleanSecret(secret)].reduce(
    (sum, character) => sum + character.charCodeAt(0),
    0
  );
  return total % 26 || 3;
}

function caesar(text, shift) {
  return String(text)
    .split("")
    .map((character) => {
      const upper = character.toUpperCase();
      const index = ALPHABET.indexOf(upper);
      if (index < 0) return character;

      const output = ALPHABET[(index + shift + 26) % 26];
      return character === upper ? output : output.toLowerCase();
    })
    .join("");
}

function keyword(secret) {
  return cleanSecret(secret).replace(/[^A-Z]/g, "") || "CRYPTO";
}

function vigenere(text, secret, decrypt = false) {
  const key = keyword(secret);
  let keyIndex = 0;

  return String(text)
    .split("")
    .map((character) => {
      const upper = character.toUpperCase();
      const index = ALPHABET.indexOf(upper);
      if (index < 0) return character;

      const shift = ALPHABET.indexOf(key[keyIndex % key.length]);
      const output =
        ALPHABET[(index + (decrypt ? -shift : shift) + 26) % 26];

      keyIndex += 1;
      return character === upper ? output : output.toLowerCase();
    })
    .join("");
}

export function normalizeSecretKey(secretKey) {
  return cleanSecret(secretKey);
}

export function encryptEducationalMessage(text, config = {}) {
  const algorithm =
    config.algorithm === "vigenere" ? "vigenere" : "caesar";
  const secretKey = cleanSecret(config.secretKey);

  if (algorithm === "vigenere") {
    return {
      algorithm,
      algorithmLabel: "Vigenère",
      ciphertext: vigenere(text, secretKey),
      keyHint: `${secretKey.slice(0, 2)}••••`,
      note:
        "Educational simulation. The key and plaintext are stored in Firestore.",
    };
  }

  const shift = secretShift(secretKey);

  return {
    algorithm,
    algorithmLabel: "Caesar",
    ciphertext: caesar(text, shift),
    shift,
    keyHint: `${secretKey.slice(0, 2)}••••`,
    note:
      "Educational simulation. The key and plaintext are stored in Firestore.",
  };
}

export function decryptEducationalMessage(ciphertext, config = {}) {
  const algorithm =
    config.algorithm === "vigenere" ? "vigenere" : "caesar";
  const secretKey = cleanSecret(config.secretKey);

  return algorithm === "vigenere"
    ? vigenere(ciphertext, secretKey, true)
    : caesar(ciphertext, -secretShift(secretKey));
}

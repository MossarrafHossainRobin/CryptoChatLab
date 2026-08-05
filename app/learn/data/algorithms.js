export const learnAlgorithms = [
  {
    id: "caesar",
    name: "Caesar Cipher",
    shortName: "Caesar",
    category: "Classical Substitution",
    level: "Beginner",
    icon: "rows",
    summary:
      "Shift every alphabetic character by a fixed key.",
    formula: "E(x) = (x + k) mod 26",
    decryptFormula: "D(x) = (x - k) mod 26",
    defaultText: "HELLO",
    defaultKey: "3",
    keyLabel: "Shift key",
    keyPlaceholder: "3",
    theory:
      "The Caesar Cipher replaces each plaintext letter with another letter a fixed number of positions away in the alphabet. It is useful for understanding substitution, modular arithmetic and reversible transformations.",
    example: "HELLO with key 3 becomes KHOOR.",
    security:
      "Educational only. The key space is very small and can be brute-forced easily.",
  },
  {
    id: "multiplicative",
    name: "Multiplicative Cipher",
    shortName: "Multiplicative",
    category: "Classical Substitution",
    level: "Intermediate",
    icon: "sigma",
    summary:
      "Multiply each letter index by a key modulo 26.",
    formula: "E(x) = (a × x) mod 26",
    decryptFormula: "D(x) = (a⁻¹ × x) mod 26",
    defaultText: "HELLO",
    defaultKey: "5",
    keyLabel: "Multiplicative key",
    keyPlaceholder: "5",
    theory:
      "Letters are converted to numbers from 0 to 25. Each value is multiplied by a key that must be coprime with 26. Decryption uses the modular multiplicative inverse of that key.",
    example:
      "With key 5, H with index 7 becomes J with index 9 because 5 × 7 mod 26 = 9.",
    security:
      "Educational only. Only a small set of valid keys exists.",
  },
  {
    id: "affine",
    name: "Affine Cipher",
    shortName: "Affine",
    category: "Classical Substitution",
    level: "Intermediate",
    icon: "binary",
    summary:
      "Combine multiplication and shifting in one substitution.",
    formula: "E(x) = (a × x + b) mod 26",
    decryptFormula: "D(x) = a⁻¹(x - b) mod 26",
    defaultText: "HELLO",
    defaultKey: "5,8",
    keyLabel: "Keys a,b",
    keyPlaceholder: "5,8",
    theory:
      "The Affine Cipher applies two operations: multiplication by a key a and addition of a key b. The value a must be coprime with 26 so that its modular inverse exists.",
    example:
      "Using a = 5 and b = 8, H with index 7 becomes R with index 17.",
    security:
      "Educational only. Frequency analysis and brute force can break it.",
  },
  {
    id: "playfair",
    name: "Playfair Cipher",
    shortName: "Playfair",
    category: "Digraph Substitution",
    level: "Intermediate",
    icon: "grid",
    summary:
      "Encrypt pairs of letters using a 5 × 5 key matrix.",
    formula:
      "Digraph rules: same row, same column or rectangle",
    decryptFormula:
      "Reverse the row and column movement",
    defaultText: "HIDETHEGOLD",
    defaultKey: "MONARCHY",
    keyLabel: "Keyword",
    keyPlaceholder: "MONARCHY",
    theory:
      "Playfair encrypts letter pairs instead of individual letters. A 5 × 5 matrix is built from a keyword, usually combining I and J. Pairs are transformed using same-row, same-column or rectangle rules.",
    example:
      "The keyword MONARCHY creates a matrix used to encrypt digraphs such as HI, DE and TH.",
    security:
      "Stronger than monoalphabetic substitution historically, but not secure today.",
  },
  {
    id: "autokey",
    name: "Autokey Cipher",
    shortName: "Autokey",
    category: "Polyalphabetic",
    level: "Intermediate",
    icon: "key",
    summary:
      "Extend a keyword with plaintext to build the key stream.",
    formula: "Cᵢ = (Pᵢ + Kᵢ) mod 26",
    decryptFormula: "Pᵢ = (Cᵢ - Kᵢ) mod 26",
    defaultText: "ATTACKATDAWN",
    defaultKey: "QUEENLY",
    keyLabel: "Primer keyword",
    keyPlaceholder: "QUEENLY",
    theory:
      "Autokey starts with a short primer keyword and then appends plaintext letters to create a longer key stream. This reduces obvious repetition compared with a repeating-key Vigenère Cipher.",
    example:
      "Primer QUEENLY with plaintext ATTACKATDAWN creates a growing key stream.",
    security:
      "Educational only. Known-plaintext patterns can reveal the key stream.",
  },
  {
    id: "vigenere",
    name: "Vigenère Cipher",
    shortName: "Vigenère",
    category: "Polyalphabetic",
    level: "Intermediate",
    icon: "table",
    summary:
      "Use a repeating keyword to shift each character differently.",
    formula: "Cᵢ = (Pᵢ + Kᵢ) mod 26",
    decryptFormula: "Pᵢ = (Cᵢ - Kᵢ) mod 26",
    defaultText: "ATTACKATDAWN",
    defaultKey: "LEMON",
    keyLabel: "Keyword",
    keyPlaceholder: "LEMON",
    theory:
      "The Vigenère Cipher applies a sequence of Caesar shifts determined by a repeating keyword. Each plaintext letter is combined with the corresponding key letter.",
    example:
      "ATTACKATDAWN with key LEMON becomes LXFOPVEFRNHR.",
    security:
      "Educational only. Repeated-key patterns can be attacked statistically.",
  },
  {
    id: "rail-fence",
    name: "Rail Fence Cipher",
    shortName: "Rail Fence",
    category: "Transposition",
    level: "Beginner",
    icon: "network",
    summary:
      "Write characters in a zigzag pattern across multiple rails.",
    formula:
      "Write in a zigzag pattern, then read row by row",
    decryptFormula:
      "Rebuild the zigzag positions and read the path",
    defaultText: "WEAREDISCOVEREDFLEEATONCE",
    defaultKey: "3",
    keyLabel: "Number of rails",
    keyPlaceholder: "3",
    theory:
      "Rail Fence is a transposition cipher. It does not replace letters; it changes their order by writing them diagonally across rails and reading each rail from left to right.",
    example:
      "With 3 rails, the plaintext is arranged in a repeating downward and upward zigzag.",
    security:
      "Educational only. The structure is easy to reconstruct.",
  },
  {
    id: "columnar-transposition",
    name: "Columnar Transposition",
    shortName: "Columnar",
    category: "Transposition",
    level: "Intermediate",
    icon: "columns",
    summary:
      "Fill a grid and read columns according to keyword order.",
    formula:
      "Write rows, then read ranked columns",
    decryptFormula:
      "Refill ranked columns, then read rows",
    defaultText: "WEAREDISCOVERED",
    defaultKey: "ZEBRA",
    keyLabel: "Column keyword",
    keyPlaceholder: "ZEBRA",
    theory:
      "The plaintext is written into rows beneath a keyword. The keyword letters determine the order in which columns are read. Decryption reconstructs the same grid.",
    example:
      "Keyword ZEBRA gives each column a rank based on alphabetical order.",
    security:
      "Educational only. An attacker can test likely column lengths and language patterns.",
  },
  {
    id: "des",
    name: "DES",
    shortName: "DES",
    category: "Symmetric Block Cipher",
    level: "Advanced",
    icon: "shuffle",
    summary:
      "Visualize Feistel rounds, substitutions and left-right swaps.",
    formula:
      "Lᵢ = Rᵢ₋₁, Rᵢ = Lᵢ₋₁ XOR F(Rᵢ₋₁,Kᵢ)",
    decryptFormula:
      "Apply the round keys in reverse order",
    defaultText: "HELLODES",
    defaultKey: "SECRET56",
    keyLabel: "Educational key",
    keyPlaceholder: "SECRET56",
    theory:
      "DES is a historical 64-bit block cipher using a 56-bit effective key and 16 Feistel rounds. This module visualizes its round structure rather than implementing production-grade DES.",
    example:
      "A block is split into left and right halves, processed through round functions and swapped repeatedly.",
    security:
      "DES is obsolete because its effective key length is too small. This simulation is educational.",
    educationalOnly: true,
  },
  {
    id: "aes",
    name: "AES",
    shortName: "AES",
    category: "Symmetric Block Cipher",
    level: "Advanced",
    icon: "shield",
    summary:
      "Animate the AES state matrix through its major round stages.",
    formula:
      "SubBytes → ShiftRows → MixColumns → AddRoundKey",
    decryptFormula:
      "Apply the inverse AES transformations",
    defaultText: "HELLO AES LAB",
    defaultKey: "CRYPTOCHATKEY123",
    keyLabel: "Educational key",
    keyPlaceholder: "CRYPTOCHATKEY123",
    theory:
      "AES processes a 128-bit state matrix using substitution, row shifting, column mixing and round-key addition. This module visualizes the transformations for learning purposes.",
    example:
      "The 16-byte input is arranged into a 4 × 4 state matrix before round transformations.",
    security:
      "The visualizer is educational and is not a replacement for the Web Crypto API or reviewed cryptographic libraries.",
    educationalOnly: true,
  },
  {
    id: "rsa",
    name: "RSA",
    shortName: "RSA",
    category: "Asymmetric Cryptography",
    level: "Advanced",
    icon: "lock",
    summary:
      "Generate small teaching keys and animate modular exponentiation.",
    formula: "c = mᵉ mod n",
    decryptFormula: "m = cᵈ mod n",
    defaultText: "HI",
    defaultKey: "61,53,17",
    keyLabel: "p,q,e",
    keyPlaceholder: "61,53,17",
    theory:
      "RSA uses a public key for encryption and a private key for decryption. Two primes create n and Euler's totient. The private exponent is the modular inverse of e.",
    example:
      "Using p = 61, q = 53 and e = 17 produces the classic small teaching key pair.",
    security:
      "Small primes are used only for teaching. Real RSA requires secure libraries, large keys and padding.",
    educationalOnly: true,
  },
];

export function getLearnAlgorithm(id) {
  return learnAlgorithms.find(
    (algorithm) => algorithm.id === id
  );
}

export function getAdjacentAlgorithms(id) {
  const index = learnAlgorithms.findIndex(
    (algorithm) => algorithm.id === id
  );

  return {
    previous:
      index > 0
        ? learnAlgorithms[index - 1]
        : null,

    next:
      index >= 0 &&
      index < learnAlgorithms.length - 1
        ? learnAlgorithms[index + 1]
        : null,
  };
}
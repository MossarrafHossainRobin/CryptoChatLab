export const BOT_ID = "crypto-bot";
export const SESSION_DAYS = 180;

export const ALGORITHMS = [
  { id: "caesar", name: "Caesar Cipher", category: "Substitution", keyLabel: "Shift", defaultKey: "3", level: "Beginner", status: "Educational" },
  { id: "multiplicative", name: "Multiplicative Cipher", category: "Substitution", keyLabel: "Coprime key", defaultKey: "5", level: "Beginner", status: "Educational" },
  { id: "affine", name: "Affine Cipher", category: "Substitution", keyLabel: "a,b", defaultKey: "5,8", level: "Intermediate", status: "Educational" },
  { id: "playfair", name: "Playfair Cipher", category: "Digraph", keyLabel: "Keyword", defaultKey: "MONARCHY", level: "Intermediate", status: "Educational" },
  { id: "autokey", name: "Autokey Cipher", category: "Polyalphabetic", keyLabel: "Primer", defaultKey: "QUEENLY", level: "Intermediate", status: "Educational" },
  { id: "vigenere", name: "Vigenère Cipher", category: "Polyalphabetic", keyLabel: "Keyword", defaultKey: "LEMON", level: "Intermediate", status: "Educational" },
  { id: "railfence", name: "Rail Fence Cipher", category: "Transposition", keyLabel: "Rails", defaultKey: "3", level: "Beginner", status: "Educational" },
  { id: "columnar", name: "Columnar Transposition", category: "Transposition", keyLabel: "Keyword", defaultKey: "ZEBRAS", level: "Intermediate", status: "Educational" },
  { id: "des", name: "DES", category: "Block Cipher", keyLabel: "Passphrase", defaultKey: "legacy-key", level: "Advanced", status: "Legacy" },
  { id: "aes", name: "AES-GCM", category: "Block Cipher", keyLabel: "Passphrase", defaultKey: "class-secret", level: "Advanced", status: "Modern" },
  { id: "rsa", name: "RSA-OAEP", category: "Public Key", keyLabel: "PEM key", defaultKey: "", level: "Advanced", status: "Modern" }
];

export const NAV_ITEMS = [
  { href: "/", label: "Home", icon: "Home" },
  { href: "/chat", label: "Chat", icon: "MessageCircle" },
  { href: "/learn", label: "Learn", icon: "BookOpen" },
  { href: "/algorithm", label: "Algorithms", icon: "FlaskConical" },
  { href: "/challenges", label: "Challenges", icon: "Trophy" },
  { href: "/profile", label: "Profile", icon: "UserRound" }
];

export const ALGORITHM_DESCRIPTIONS = {
  caesar: "A monoalphabetic substitution that moves each letter by a fixed shift.",
  multiplicative: "Maps each letter index through modular multiplication using a coprime key.",
  affine: "Combines multiplication and addition modulo 26.",
  playfair: "Encrypts pairs of letters using a 5×5 keyword matrix.",
  autokey: "Extends an initial primer with plaintext to create a changing key stream.",
  vigenere: "Uses a repeating keyword to apply multiple Caesar shifts.",
  railfence: "Writes the message in a zigzag over rails and reads row by row.",
  columnar: "Writes text in rows and reads columns according to keyword order.",
  des: "A historical 64-bit block cipher included only for legacy education.",
  aes: "Authenticated modern symmetric encryption using AES-GCM.",
  rsa: "Public-key encryption using RSA-OAEP with SHA-256."
};

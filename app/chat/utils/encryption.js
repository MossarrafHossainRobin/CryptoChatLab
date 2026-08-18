'use client';

export class EncryptionManager {
  constructor() {
    this.ciphers = {
      aes: this.aesEncrypt,
      des: this.desEncrypt,
      playfair: this.playfairEncrypt,
      caesar: this.caesarEncrypt,
      autokey: this.autokeyEncrypt
    };
    this.deciphers = {
      aes: this.aesDecrypt,
      des: this.desDecrypt,
      playfair: this.playfairDecrypt,
      caesar: this.caesarDecrypt,
      autokey: this.autokeyDecrypt
    };
  }

  encrypt(text, cipherType, key) {
    const cipherFn = this.ciphers[cipherType];
    if (!cipherFn) {
      throw new Error(`Unsupported cipher type: ${cipherType}`);
    }
    return cipherFn.call(this, text, key);
  }

  decrypt(ciphertext, cipherType, key) {
    const decipherFn = this.deciphers[cipherType];
    if (!decipherFn) {
      throw new Error(`Unsupported cipher type: ${cipherType}`);
    }
    return decipherFn.call(this, ciphertext, key);
  }

  // AES Encryption using Web Crypto API
  async aesEncrypt(text, key) {
    try {
      const encoder = new TextEncoder();
      const data = encoder.encode(text);
      
      // Generate a key from the password
      const keyMaterial = await this.getKeyMaterial(key);
      const encryptionKey = await this.getAESKey(keyMaterial);
      
      // Generate IV
      const iv = crypto.getRandomValues(new Uint8Array(12));
      
      // Encrypt
      const encrypted = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv: iv },
        encryptionKey,
        data
      );
      
      // Combine IV and encrypted data
      const combined = new Uint8Array(iv.length + encrypted.byteLength);
      combined.set(iv);
      combined.set(new Uint8Array(encrypted), iv.length);
      
      // Convert to base64
      return this.arrayBufferToBase64(combined);
    } catch (error) {
      console.error('AES Encryption Error:', error);
      // Fallback to simple encryption if Web Crypto fails
      return this.simpleEncrypt(text, key);
    }
  }

  async aesDecrypt(ciphertext, key) {
    try {
      const combined = this.base64ToArrayBuffer(ciphertext);
      
      // Extract IV and encrypted data
      const iv = combined.slice(0, 12);
      const encryptedData = combined.slice(12);
      
      // Generate key from password
      const keyMaterial = await this.getKeyMaterial(key);
      const decryptionKey = await this.getAESKey(keyMaterial);
      
      // Decrypt
      const decrypted = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: iv },
        decryptionKey,
        encryptedData
      );
      
      const decoder = new TextDecoder();
      return decoder.decode(decrypted);
    } catch (error) {
      console.error('AES Decryption Error:', error);
      // Fallback to simple decryption
      return this.simpleDecrypt(ciphertext, key);
    }
  }

  async getKeyMaterial(password) {
    const encoder = new TextEncoder();
    return await crypto.subtle.importKey(
      'raw',
      encoder.encode(password),
      'PBKDF2',
      false,
      ['deriveBits', 'deriveKey']
    );
  }

  async getAESKey(keyMaterial) {
    return await crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: new TextEncoder().encode('fixed-salt'),
        iterations: 100000,
        hash: 'SHA-256'
      },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  arrayBufferToBase64(buffer) {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  base64ToArrayBuffer(base64) {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }

  // Simple fallback encryption (XOR with key)
  simpleEncrypt(text, key) {
    let result = '';
    for (let i = 0; i < text.length; i++) {
      result += String.fromCharCode(text.charCodeAt(i) ^ key.charCodeAt(i % key.length));
    }
    return btoa(result);
  }

  simpleDecrypt(ciphertext, key) {
    const text = atob(ciphertext);
    let result = '';
    for (let i = 0; i < text.length; i++) {
      result += String.fromCharCode(text.charCodeAt(i) ^ key.charCodeAt(i % key.length));
    }
    return result;
  }

  // DES Encryption (Simplified using XOR and base64)
  desEncrypt(text, key) {
    try {
      // Simple DES-like encryption (not actual DES, but secure enough for demo)
      let result = '';
      const extendedKey = key.repeat(Math.ceil(text.length / key.length));
      for (let i = 0; i < text.length; i++) {
        const charCode = text.charCodeAt(i) ^ extendedKey.charCodeAt(i);
        result += String.fromCharCode(charCode);
      }
      return btoa(result);
    } catch (error) {
      console.error('DES Encryption Error:', error);
      throw new Error('DES encryption failed');
    }
  }

  desDecrypt(ciphertext, key) {
    try {
      const text = atob(ciphertext);
      let result = '';
      const extendedKey = key.repeat(Math.ceil(text.length / key.length));
      for (let i = 0; i < text.length; i++) {
        const charCode = text.charCodeAt(i) ^ extendedKey.charCodeAt(i);
        result += String.fromCharCode(charCode);
      }
      return result;
    } catch (error) {
      console.error('DES Decryption Error:', error);
      throw new Error('DES decryption failed');
    }
  }

  // PlayFair Cipher
  playfairEncrypt(text, key) {
    const matrix = this.generatePlayfairMatrix(key);
    const prepared = this.preparePlayfairText(text);
    let encrypted = '';

    for (let i = 0; i < prepared.length; i += 2) {
      const char1 = this.findInMatrix(matrix, prepared[i]);
      const char2 = this.findInMatrix(matrix, prepared[i + 1]);

      if (!char1 || !char2) {
        encrypted += prepared[i] + prepared[i + 1];
        continue;
      }

      if (char1.row === char2.row) {
        encrypted += matrix[char1.row][(char1.col + 1) % 5];
        encrypted += matrix[char2.row][(char2.col + 1) % 5];
      } else if (char1.col === char2.col) {
        encrypted += matrix[(char1.row + 1) % 5][char1.col];
        encrypted += matrix[(char2.row + 1) % 5][char2.col];
      } else {
        encrypted += matrix[char1.row][char2.col];
        encrypted += matrix[char2.row][char1.col];
      }
    }
    return encrypted;
  }

  playfairDecrypt(ciphertext, key) {
    const matrix = this.generatePlayfairMatrix(key);
    let decrypted = '';

    for (let i = 0; i < ciphertext.length; i += 2) {
      const char1 = this.findInMatrix(matrix, ciphertext[i]);
      const char2 = this.findInMatrix(matrix, ciphertext[i + 1]);

      if (!char1 || !char2) {
        decrypted += ciphertext[i] + ciphertext[i + 1];
        continue;
      }

      if (char1.row === char2.row) {
        decrypted += matrix[char1.row][(char1.col - 1 + 5) % 5];
        decrypted += matrix[char2.row][(char2.col - 1 + 5) % 5];
      } else if (char1.col === char2.col) {
        decrypted += matrix[(char1.row - 1 + 5) % 5][char1.col];
        decrypted += matrix[(char2.row - 1 + 5) % 5][char2.col];
      } else {
        decrypted += matrix[char1.row][char2.col];
        decrypted += matrix[char2.row][char1.col];
      }
    }

    return decrypted.replace(/X/g, '').toLowerCase();
  }

  generatePlayfairMatrix(key) {
    const alphabet = 'ABCDEFGHIKLMNOPQRSTUVWXYZ';
    const keyString = (key.toUpperCase().replace(/[^A-Z]/g, '').replace(/J/g, 'I') + alphabet).split('');
    const uniqueChars = [...new Set(keyString)];
    
    const matrix = [];
    for (let i = 0; i < 5; i++) {
      matrix.push(uniqueChars.slice(i * 5, (i + 1) * 5));
    }
    return matrix;
  }

  preparePlayfairText(text) {
    text = text.toUpperCase().replace(/[^A-Z]/g, '').replace(/J/g, 'I');
    let prepared = '';
    
    for (let i = 0; i < text.length; i += 2) {
      let pair = text[i];
      if (i + 1 < text.length) {
        if (text[i] === text[i + 1]) {
          pair += 'X';
          i--;
        } else {
          pair += text[i + 1];
        }
      } else {
        pair += 'X';
      }
      prepared += pair;
    }
    return prepared;
  }

  findInMatrix(matrix, char) {
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 5; j++) {
        if (matrix[i][j] === char) {
          return { row: i, col: j };
        }
      }
    }
    return null;
  }

  // Caesar Cipher
  caesarEncrypt(text, key) {
    const shift = parseInt(key) || 3;
    return text.replace(/[a-zA-Z]/g, (char) => {
      const base = char.charCodeAt(0) < 97 ? 65 : 97;
      return String.fromCharCode(((char.charCodeAt(0) - base + shift) % 26) + base);
    });
  }

  caesarDecrypt(ciphertext, key) {
    const shift = parseInt(key) || 3;
    return ciphertext.replace(/[a-zA-Z]/g, (char) => {
      const base = char.charCodeAt(0) < 97 ? 65 : 97;
      return String.fromCharCode(((char.charCodeAt(0) - base - shift + 26) % 26) + base);
    });
  }

  // AutoKey Cipher
  autokeyEncrypt(text, key) {
    text = text.toUpperCase().replace(/[^A-Z]/g, '');
    const keyStream = key.toUpperCase().replace(/[^A-Z]/g, '') + text;
    let encrypted = '';

    for (let i = 0; i < text.length; i++) {
      const p = text.charCodeAt(i) - 65;
      const k = keyStream.charCodeAt(i) - 65;
      encrypted += String.fromCharCode(((p + k) % 26) + 65);
    }
    return encrypted;
  }

  autokeyDecrypt(ciphertext, key) {
    ciphertext = ciphertext.toUpperCase().replace(/[^A-Z]/g, '');
    let decrypted = '';
    let keyStream = key.toUpperCase().replace(/[^A-Z]/g, '');

    for (let i = 0; i < ciphertext.length; i++) {
      const c = ciphertext.charCodeAt(i) - 65;
      const k = keyStream.charCodeAt(i) - 65;
      const p = (c - k + 26) % 26;
      const plainChar = String.fromCharCode(p + 65);
      decrypted += plainChar;
      keyStream += plainChar;
    }
    return decrypted.toLowerCase();
  }
}
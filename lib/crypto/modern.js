function textToBytes(text) {
  return Array.from(new TextEncoder().encode(String(text || '')));
}

function bytesToText(bytes) {
  return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(bytes));
}

function bytesToBase64(bytes) {
  if (typeof Buffer !== 'undefined') return Buffer.from(bytes).toString('base64');
  let binary = '';
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary);
}

function base64ToBytes(value) {
  if (typeof Buffer !== 'undefined') return Array.from(Buffer.from(String(value || ''), 'base64'));
  return Array.from(atob(String(value || '')), (char) => char.charCodeAt(0));
}

function pad(bytes, blockSize) {
  const count = blockSize - (bytes.length % blockSize || blockSize);
  const padLength = count === 0 ? blockSize : count;
  return [...bytes, ...Array(padLength).fill(padLength)];
}

function unpad(bytes, blockSize) {
  if (!bytes.length || bytes.length % blockSize !== 0) throw new Error('Invalid ciphertext length.');
  const count = bytes[bytes.length - 1];
  if (count < 1 || count > blockSize) throw new Error('Invalid key or corrupted ciphertext.');
  for (let i = bytes.length - count; i < bytes.length; i += 1) {
    if (bytes[i] !== count) throw new Error('Invalid key or corrupted ciphertext.');
  }
  return bytes.slice(0, -count);
}

function deriveKeyBytes(passphrase, size) {
  const source = textToBytes(passphrase || '');
  if (!source.length) throw new Error('Enter an encryption passphrase.');
  const key = [];
  let state = 0x6d;
  for (let i = 0; i < size; i += 1) {
    const byte = source[i % source.length];
    state = (state * 131 + byte + i * 17) & 0xff;
    key.push(byte ^ state);
  }
  return key;
}

// ---------------- AES-128 educational ECB implementation ----------------
const AES_SBOX = [
  0x63,0x7c,0x77,0x7b,0xf2,0x6b,0x6f,0xc5,0x30,0x01,0x67,0x2b,0xfe,0xd7,0xab,0x76,
  0xca,0x82,0xc9,0x7d,0xfa,0x59,0x47,0xf0,0xad,0xd4,0xa2,0xaf,0x9c,0xa4,0x72,0xc0,
  0xb7,0xfd,0x93,0x26,0x36,0x3f,0xf7,0xcc,0x34,0xa5,0xe5,0xf1,0x71,0xd8,0x31,0x15,
  0x04,0xc7,0x23,0xc3,0x18,0x96,0x05,0x9a,0x07,0x12,0x80,0xe2,0xeb,0x27,0xb2,0x75,
  0x09,0x83,0x2c,0x1a,0x1b,0x6e,0x5a,0xa0,0x52,0x3b,0xd6,0xb3,0x29,0xe3,0x2f,0x84,
  0x53,0xd1,0x00,0xed,0x20,0xfc,0xb1,0x5b,0x6a,0xcb,0xbe,0x39,0x4a,0x4c,0x58,0xcf,
  0xd0,0xef,0xaa,0xfb,0x43,0x4d,0x33,0x85,0x45,0xf9,0x02,0x7f,0x50,0x3c,0x9f,0xa8,
  0x51,0xa3,0x40,0x8f,0x92,0x9d,0x38,0xf5,0xbc,0xb6,0xda,0x21,0x10,0xff,0xf3,0xd2,
  0xcd,0x0c,0x13,0xec,0x5f,0x97,0x44,0x17,0xc4,0xa7,0x7e,0x3d,0x64,0x5d,0x19,0x73,
  0x60,0x81,0x4f,0xdc,0x22,0x2a,0x90,0x88,0x46,0xee,0xb8,0x14,0xde,0x5e,0x0b,0xdb,
  0xe0,0x32,0x3a,0x0a,0x49,0x06,0x24,0x5c,0xc2,0xd3,0xac,0x62,0x91,0x95,0xe4,0x79,
  0xe7,0xc8,0x37,0x6d,0x8d,0xd5,0x4e,0xa9,0x6c,0x56,0xf4,0xea,0x65,0x7a,0xae,0x08,
  0xba,0x78,0x25,0x2e,0x1c,0xa6,0xb4,0xc6,0xe8,0xdd,0x74,0x1f,0x4b,0xbd,0x8b,0x8a,
  0x70,0x3e,0xb5,0x66,0x48,0x03,0xf6,0x0e,0x61,0x35,0x57,0xb9,0x86,0xc1,0x1d,0x9e,
  0xe1,0xf8,0x98,0x11,0x69,0xd9,0x8e,0x94,0x9b,0x1e,0x87,0xe9,0xce,0x55,0x28,0xdf,
  0x8c,0xa1,0x89,0x0d,0xbf,0xe6,0x42,0x68,0x41,0x99,0x2d,0x0f,0xb0,0x54,0xbb,0x16,
];
const AES_INV_SBOX = Array(256).fill(0);
AES_SBOX.forEach((value, index) => { AES_INV_SBOX[value] = index; });
const RCON = [0x00,0x01,0x02,0x04,0x08,0x10,0x20,0x40,0x80,0x1b,0x36];

function xtime(value) { return ((value << 1) ^ ((value & 0x80) ? 0x1b : 0)) & 0xff; }
function gfMul(a, b) {
  let x = a; let y = b; let result = 0;
  while (y) { if (y & 1) result ^= x; x = xtime(x); y >>= 1; }
  return result;
}
function aesKeyExpansion(key) {
  const expanded = Array(176).fill(0);
  key.forEach((value, index) => { expanded[index] = value; });
  let bytes = 16; let rconIndex = 1; const temp = [0,0,0,0];
  while (bytes < 176) {
    for (let i = 0; i < 4; i += 1) temp[i] = expanded[bytes - 4 + i];
    if (bytes % 16 === 0) {
      const first = temp.shift(); temp.push(first);
      for (let i = 0; i < 4; i += 1) temp[i] = AES_SBOX[temp[i]];
      temp[0] ^= RCON[rconIndex++];
    }
    for (let i = 0; i < 4; i += 1) { expanded[bytes] = expanded[bytes - 16] ^ temp[i]; bytes += 1; }
  }
  return expanded;
}
function addRoundKey(state, expanded, round) { for (let i = 0; i < 16; i += 1) state[i] ^= expanded[round * 16 + i]; }
function subBytes(state, inverse = false) { const box = inverse ? AES_INV_SBOX : AES_SBOX; for (let i = 0; i < 16; i += 1) state[i] = box[state[i]]; }
function shiftRows(state, inverse = false) {
  const copy = state.slice();
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      const sourceCol = (col + (inverse ? -row : row) + 4) % 4;
      state[row + 4 * col] = copy[row + 4 * sourceCol];
    }
  }
}
function mixColumns(state, inverse = false) {
  for (let col = 0; col < 4; col += 1) {
    const i = col * 4; const a = state.slice(i, i + 4);
    if (!inverse) {
      state[i] = gfMul(a[0],2) ^ gfMul(a[1],3) ^ a[2] ^ a[3];
      state[i+1] = a[0] ^ gfMul(a[1],2) ^ gfMul(a[2],3) ^ a[3];
      state[i+2] = a[0] ^ a[1] ^ gfMul(a[2],2) ^ gfMul(a[3],3);
      state[i+3] = gfMul(a[0],3) ^ a[1] ^ a[2] ^ gfMul(a[3],2);
    } else {
      state[i] = gfMul(a[0],14) ^ gfMul(a[1],11) ^ gfMul(a[2],13) ^ gfMul(a[3],9);
      state[i+1] = gfMul(a[0],9) ^ gfMul(a[1],14) ^ gfMul(a[2],11) ^ gfMul(a[3],13);
      state[i+2] = gfMul(a[0],13) ^ gfMul(a[1],9) ^ gfMul(a[2],14) ^ gfMul(a[3],11);
      state[i+3] = gfMul(a[0],11) ^ gfMul(a[1],13) ^ gfMul(a[2],9) ^ gfMul(a[3],14);
    }
  }
}
function aesEncryptBlock(block, expanded) {
  const state = block.slice(); addRoundKey(state, expanded, 0);
  for (let round = 1; round < 10; round += 1) { subBytes(state); shiftRows(state); mixColumns(state); addRoundKey(state, expanded, round); }
  subBytes(state); shiftRows(state); addRoundKey(state, expanded, 10); return state;
}
function aesDecryptBlock(block, expanded) {
  const state = block.slice(); addRoundKey(state, expanded, 10);
  for (let round = 9; round > 0; round -= 1) { shiftRows(state, true); subBytes(state, true); addRoundKey(state, expanded, round); mixColumns(state, true); }
  shiftRows(state, true); subBytes(state, true); addRoundKey(state, expanded, 0); return state;
}

export function aes(text, key, decrypt = false) {
  const keyBytes = deriveKeyBytes(key, 16);
  const expanded = aesKeyExpansion(keyBytes);
  if (!decrypt) {
    const input = pad(textToBytes(text), 16); const encrypted = [];
    for (let i = 0; i < input.length; i += 16) encrypted.push(...aesEncryptBlock(input.slice(i, i + 16), expanded));
    return { output: bytesToBase64(encrypted), steps: ['Convert the passphrase into a 128-bit classroom key.', 'Apply AddRoundKey, nine full AES rounds and the final round.', 'Encode encrypted blocks as Base64.'], formula: 'AES-128: SubBytes → ShiftRows → MixColumns → AddRoundKey' };
  }
  try {
    const input = base64ToBytes(text); if (input.length % 16) throw new Error('Invalid AES ciphertext.');
    const decrypted = []; for (let i = 0; i < input.length; i += 16) decrypted.push(...aesDecryptBlock(input.slice(i, i + 16), expanded));
    return { output: bytesToText(unpad(decrypted, 16)), steps: ['Decode Base64 encrypted blocks.', 'Apply inverse round transformations with reversed round keys.', 'Remove padding and recover UTF-8 plaintext.'], formula: 'Inverse AES-128 round transformations' };
  } catch { throw new Error('AES decryption failed. Check the passphrase and ciphertext.'); }
}

// ---------------- DES educational ECB implementation ----------------
const IP=[58,50,42,34,26,18,10,2,60,52,44,36,28,20,12,4,62,54,46,38,30,22,14,6,64,56,48,40,32,24,16,8,57,49,41,33,25,17,9,1,59,51,43,35,27,19,11,3,61,53,45,37,29,21,13,5,63,55,47,39,31,23,15,7];
const FP=[40,8,48,16,56,24,64,32,39,7,47,15,55,23,63,31,38,6,46,14,54,22,62,30,37,5,45,13,53,21,61,29,36,4,44,12,52,20,60,28,35,3,43,11,51,19,59,27,34,2,42,10,50,18,58,26,33,1,41,9,49,17,57,25];
const E=[32,1,2,3,4,5,4,5,6,7,8,9,8,9,10,11,12,13,12,13,14,15,16,17,16,17,18,19,20,21,20,21,22,23,24,25,24,25,26,27,28,29,28,29,30,31,32,1];
const P=[16,7,20,21,29,12,28,17,1,15,23,26,5,18,31,10,2,8,24,14,32,27,3,9,19,13,30,6,22,11,4,25];
const PC1=[57,49,41,33,25,17,9,1,58,50,42,34,26,18,10,2,59,51,43,35,27,19,11,3,60,52,44,36,63,55,47,39,31,23,15,7,62,54,46,38,30,22,14,6,61,53,45,37,29,21,13,5,28,20,12,4];
const PC2=[14,17,11,24,1,5,3,28,15,6,21,10,23,19,12,4,26,8,16,7,27,20,13,2,41,52,31,37,47,55,30,40,51,45,33,48,44,49,39,56,34,53,46,42,50,36,29,32];
const SHIFTS=[1,1,2,2,2,2,2,2,1,2,2,2,2,2,2,1];
const SBOX=[
[[14,4,13,1,2,15,11,8,3,10,6,12,5,9,0,7],[0,15,7,4,14,2,13,1,10,6,12,11,9,5,3,8],[4,1,14,8,13,6,2,11,15,12,9,7,3,10,5,0],[15,12,8,2,4,9,1,7,5,11,3,14,10,0,6,13]],
[[15,1,8,14,6,11,3,4,9,7,2,13,12,0,5,10],[3,13,4,7,15,2,8,14,12,0,1,10,6,9,11,5],[0,14,7,11,10,4,13,1,5,8,12,6,9,3,2,15],[13,8,10,1,3,15,4,2,11,6,7,12,0,5,14,9]],
[[10,0,9,14,6,3,15,5,1,13,12,7,11,4,2,8],[13,7,0,9,3,4,6,10,2,8,5,14,12,11,15,1],[13,6,4,9,8,15,3,0,11,1,2,12,5,10,14,7],[1,10,13,0,6,9,8,7,4,15,14,3,11,5,2,12]],
[[7,13,14,3,0,6,9,10,1,2,8,5,11,12,4,15],[13,8,11,5,6,15,0,3,4,7,2,12,1,10,14,9],[10,6,9,0,12,11,7,13,15,1,3,14,5,2,8,4],[3,15,0,6,10,1,13,8,9,4,5,11,12,7,2,14]],
[[2,12,4,1,7,10,11,6,8,5,3,15,13,0,14,9],[14,11,2,12,4,7,13,1,5,0,15,10,3,9,8,6],[4,2,1,11,10,13,7,8,15,9,12,5,6,3,0,14],[11,8,12,7,1,14,2,13,6,15,0,9,10,4,5,3]],
[[12,1,10,15,9,2,6,8,0,13,3,4,14,7,5,11],[10,15,4,2,7,12,9,5,6,1,13,14,0,11,3,8],[9,14,15,5,2,8,12,3,7,0,4,10,1,13,11,6],[4,3,2,12,9,5,15,10,11,14,1,7,6,0,8,13]],
[[4,11,2,14,15,0,8,13,3,12,9,7,5,10,6,1],[13,0,11,7,4,9,1,10,14,3,5,12,2,15,8,6],[1,4,11,13,12,3,7,14,10,15,6,8,0,5,9,2],[6,11,13,8,1,4,10,7,9,5,0,15,14,2,3,12]],
[[13,2,8,4,6,15,11,1,10,9,3,14,5,0,12,7],[1,15,13,8,10,3,7,4,12,5,6,11,0,14,9,2],[7,11,4,1,9,12,14,2,0,6,10,13,15,3,5,8],[2,1,14,7,4,10,8,13,15,12,9,0,3,5,6,11]]];

function permute(value, table, inputBits) { let out=0n; for (const position of table) out=(out<<1n)|((value>>BigInt(inputBits-position))&1n); return out; }
function bytesToBigInt(bytes) { let value=0n; bytes.forEach((byte)=>{ value=(value<<8n)|BigInt(byte); }); return value; }
function bigIntToBytes(value, count) { const bytes=Array(count).fill(0); let current=value; for(let i=count-1;i>=0;i-=1){ bytes[i]=Number(current&255n); current>>=8n; } return bytes; }
function rotate28(value, shift) { const mask=(1n<<28n)-1n; return ((value<<BigInt(shift))|(value>>BigInt(28-shift)))&mask; }
function desKeys(keyBytes) { const key56=permute(bytesToBigInt(keyBytes),PC1,64); let c=key56>>28n; let d=key56&((1n<<28n)-1n); return SHIFTS.map((shift)=>{ c=rotate28(c,shift); d=rotate28(d,shift); return permute((c<<28n)|d,PC2,56); }); }
function desF(right,key){ const mixed=permute(right,E,32)^key; let out=0n; for(let i=0;i<8;i+=1){ const chunk=Number((mixed>>BigInt((7-i)*6))&63n); const row=((chunk&32)>>4)|(chunk&1); const col=(chunk>>1)&15; out=(out<<4n)|BigInt(SBOX[i][row][col]); } return permute(out,P,32); }
function desBlock(block,keys,decrypt=false){ const ip=permute(bytesToBigInt(block),IP,64); let left=ip>>32n; let right=ip&0xffffffffn; const schedule=decrypt?[...keys].reverse():keys; for(const key of schedule){ const next=left^desF(right,key); left=right; right=next&0xffffffffn; } return bigIntToBytes(permute((right<<32n)|left,FP,64),8); }

export function des(text,key,decrypt=false){ const keyBytes=deriveKeyBytes(key,8); const keys=desKeys(keyBytes); if(!decrypt){ const input=pad(textToBytes(text),8); const encrypted=[]; for(let i=0;i<input.length;i+=8) encrypted.push(...desBlock(input.slice(i,i+8),keys)); return {output:bytesToBase64(encrypted),steps:['Convert the passphrase into a 64-bit classroom key.','Apply initial permutation and 16 Feistel rounds.','Swap halves, apply final permutation and encode as Base64.'],formula:'DES Feistel round: Lᵢ=Rᵢ₋₁, Rᵢ=Lᵢ₋₁⊕f(Rᵢ₋₁,Kᵢ)'};} try{ const input=base64ToBytes(text); if(input.length%8) throw new Error(); const decrypted=[]; for(let i=0;i<input.length;i+=8) decrypted.push(...desBlock(input.slice(i,i+8),keys,true)); return {output:bytesToText(unpad(decrypted,8)),steps:['Decode Base64 blocks.','Apply the same Feistel structure with round keys reversed.','Remove padding and recover UTF-8 plaintext.'],formula:'DES decryption uses reversed round-key order'};}catch{throw new Error('DES decryption failed. Check the passphrase and ciphertext.');}}

// ---------------- RSA educational implementation ----------------
function parseRsaKey(key) { const [pRaw,qRaw,eRaw]=String(key||'61,53,17').split(/[,:\s]+/).filter(Boolean); return {p:BigInt(pRaw||61),q:BigInt(qRaw||53),e:BigInt(eRaw||17)}; }
function bigGcd(a,b){let x=a<0n?-a:a;let y=b<0n?-b:b;while(y!==0n)[x,y]=[y,x%y];return x;}
function extendedGcd(a,b){if(b===0n)return[a,1n,0n];const[g,x1,y1]=extendedGcd(b,a%b);return[g,y1,x1-(a/b)*y1];}
function bigInverse(a,m){const[g,x]=extendedGcd(a,m);return g===1n?((x%m)+m)%m:null;}
function modPow(base,exponent,modulus){let result=1n,b=base%modulus,e=exponent;while(e>0n){if(e%2n===1n)result=(result*b)%modulus;e/=2n;b=(b*b)%modulus;}return result;}
export function rsa(text,key,decrypt=false){const{p,q,e}=parseRsaKey(key);const n=p*q,phi=(p-1n)*(q-1n);if(p<=2n||q<=2n||n<=255n)throw new Error('Choose larger educational primes so n is greater than 255. Example: 61,53,17.');if(bigGcd(e,phi)!==1n)throw new Error('RSA value e must be relatively prime to φ(n). Example key: 61,53,17.');const d=bigInverse(e,phi);if(!d)throw new Error('Could not generate the private exponent.');if(!decrypt){const output=Array.from(String(text||'')).map((char)=>modPow(BigInt(char.codePointAt(0)),e,n).toString()).join(' ');return{output,steps:[`p=${p}, q=${q}`,`n=p×q=${n}`,`φ(n)=${phi}`,`Public key=(${e}, ${n})`,`Private exponent d=${d}`,'Each character code is encrypted using c = mᵉ mod n.'],formula:'c = mᵉ mod n'};}try{const values=String(text||'').trim().split(/\s+/).filter(Boolean);const output=values.map((value)=>String.fromCodePoint(Number(modPow(BigInt(value),d,n)))).join('');return{output,steps:[`Private key=(${d}, ${n})`,'Each number is decrypted using m = cᵈ mod n.','Character codes are converted back to text.'],formula:'m = cᵈ mod n'};}catch{throw new Error('RSA ciphertext must contain space-separated integers.');}}

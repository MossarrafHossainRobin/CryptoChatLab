
const S=[99,124,119,123,242,107,111,197,48,1,103,43,254,215,171,118,202,130,201,125,250,89,71,240,173,212,162,175,156,164,114,192,183,253,147,38,54,63,247,204,52,165,229,241,113,216,49,21,4,199,35,195,24,150,5,154,7,18,128,226,235,39,178,117,9,131,44,26,27,110,90,160,82,59,214,179,41,227,47,132,83,209,0,237,32,252,177,91,106,203,190,57,74,76,88,207,208,239,170,251,67,77,51,133,69,249,2,127,80,60,159,168,81,163,64,143,146,157,56,245,188,182,218,33,16,255,243,210,205,12,19,236,95,151,68,23,196,167,126,61,100,93,25,115,96,129,79,220,34,42,144,136,70,238,184,20,222,94,11,219,224,50,58,10,73,6,36,92,194,211,172,98,145,149,228,121,231,200,55,109,141,213,78,169,108,86,244,234,101,122,174,8,186,120,37,46,28,166,180,198,232,221,116,31,75,189,139,138,112,62,181,102,72,3,246,14,97,53,87,185,134,193,29,158,225,248,152,17,105,217,142,148,155,30,135,233,206,85,40,223,140,161,137,13,191,230,66,104,65,153,45,15,176,84,187,22];
const IS=[82,9,106,213,48,54,165,56,191,64,163,158,129,243,215,251,124,227,57,130,155,47,255,135,52,142,67,68,196,222,233,203,84,123,148,50,166,194,35,61,238,76,149,11,66,250,195,78,8,46,161,102,40,217,36,178,118,91,162,73,109,139,209,37,114,248,246,100,134,104,152,22,212,164,92,204,93,101,182,146,108,112,72,80,253,237,185,218,94,21,70,87,167,141,157,132,144,216,171,0,140,188,211,10,247,228,88,5,184,179,69,6,208,44,30,143,202,63,15,2,193,175,189,3,1,19,138,107,58,145,17,65,79,103,220,234,151,242,207,206,240,180,230,115,150,172,116,34,231,173,53,133,226,249,55,232,28,117,223,110,71,241,26,113,29,41,197,137,111,183,98,14,170,24,190,27,252,86,62,75,198,210,121,32,154,219,192,254,120,205,90,244,31,221,168,51,136,7,199,49,177,18,16,89,39,128,236,95,96,81,127,169,25,181,74,13,45,229,122,159,147,201,156,239,160,224,59,77,174,42,245,176,200,235,187,60,131,83,153,97,23,43,4,126,186,119,214,38,225,105,20,99,85,33,12,125];
const RC=[0,1,2,4,8,16,32,64,128,27,54];
export const hx=b=>Number(b).toString(16).padStart(2,"0").toUpperCase();
export const hex=bs=>bs.map(hx).join("");
export const txt=v=>Array.from(new TextEncoder().encode(String(v||""))).slice(0,16).concat(Array(16).fill(0)).slice(0,16);
export const untxt=bs=>new TextDecoder().decode(Uint8Array.from(bs)).replace(/\0+$/g,"");
export const fromHex=v=>{let c=String(v||"").replace(/[^0-9a-f]/gi,"").slice(0,32).padEnd(32,"0");return Array.from({length:16},(_,i)=>parseInt(c.slice(i*2,i*2+2),16));};
export const state=bs=>Array.from({length:4},(_,r)=>Array.from({length:4},(_,c)=>bs[c*4+r]));
export const bytes=s=>Array.from({length:4},(_,c)=>Array.from({length:4},(_,r)=>s[r][c])).flat();
const cp=s=>s.map(r=>[...r]);
const xor=(a,b)=>a.map((x,i)=>x^b[i]);
const rot=w=>[w[1],w[2],w[3],w[0]];
export function keys(k){let w=[];for(let i=0;i<4;i++)w.push(k.slice(i*4,i*4+4));for(let i=4;i<44;i++){let t=[...w[i-1]];if(i%4===0){t=rot(t).map(x=>S[x]);t[0]^=RC[i/4]}w.push(xor(w[i-4],t))}return Array.from({length:11},(_,r)=>state(w.slice(r*4,r*4+4).flat()))}
export const ark=(s,k)=>s.map((r,ri)=>r.map((v,ci)=>v^k[ri][ci]));
export const sub=s=>s.map(r=>r.map(v=>S[v]));
export const isub=s=>s.map(r=>r.map(v=>IS[v]));
export const shift=s=>s.map((r,i)=>r.slice(i).concat(r.slice(0,i)));
export const ishift=s=>s.map((r,i)=>i?[...r.slice(4-i),...r.slice(0,4-i)]:[...r]);
function gm(a,b){let r=0;while(b){if(b&1)r^=a;let h=a&128;a=(a<<1)&255;if(h)a^=27;b>>=1}return r}
export function mix(s){let o=cp(s);for(let c=0;c<4;c++){let [a,b,d,e]=[s[0][c],s[1][c],s[2][c],s[3][c]];o[0][c]=gm(a,2)^gm(b,3)^d^e;o[1][c]=a^gm(b,2)^gm(d,3)^e;o[2][c]=a^b^gm(d,2)^gm(e,3);o[3][c]=gm(a,3)^b^d^gm(e,2)}return o}
export function imix(s){let o=cp(s);for(let c=0;c<4;c++){let [a,b,d,e]=[s[0][c],s[1][c],s[2][c],s[3][c]];o[0][c]=gm(a,14)^gm(b,11)^gm(d,13)^gm(e,9);o[1][c]=gm(a,9)^gm(b,14)^gm(d,11)^gm(e,13);o[2][c]=gm(a,13)^gm(b,9)^gm(d,14)^gm(e,11);o[3][c]=gm(a,11)^gm(b,13)^gm(d,9)^gm(e,14)}return o}
const snap=(name,s)=>({name,state:cp(s),hex:hex(bytes(s))});
export function encrypt(p,k){let ks=keys(k),s=state(p),rounds=[];let input=cp(s);s=ark(s,ks[0]);let initial={input,roundKey:ks[0],output:cp(s)};for(let r=1;r<=9;r++){let ops=[];s=sub(s);ops.push(snap("SubBytes",s));s=shift(s);ops.push(snap("ShiftRows",s));s=mix(s);ops.push(snap("MixColumns",s));s=ark(s,ks[r]);ops.push(snap("AddRoundKey",s));rounds.push({round:r,ops})}let f=[];s=sub(s);f.push(snap("SubBytes",s));s=shift(s);f.push(snap("ShiftRows",s));s=ark(s,ks[10]);f.push(snap("AddRoundKey",s));return{roundKeys:ks,initial,rounds,final:{round:10,ops:f},cipher:bytes(s),cipherHex:hex(bytes(s))}}
export function decrypt(c,k){let ks=keys(k),s=state(c),rounds=[];let input=cp(s);s=ark(s,ks[10]);let initial={input,roundKey:ks[10],output:cp(s)};for(let r=9;r>=1;r--){let ops=[];s=ishift(s);ops.push(snap("InvShiftRows",s));s=isub(s);ops.push(snap("InvSubBytes",s));s=ark(s,ks[r]);ops.push(snap("AddRoundKey",s));s=imix(s);ops.push(snap("InvMixColumns",s));rounds.push({round:r,ops})}let f=[];s=ishift(s);f.push(snap("InvShiftRows",s));s=isub(s);f.push(snap("InvSubBytes",s));s=ark(s,ks[0]);f.push(snap("AddRoundKey",s));let plain=bytes(s);return{roundKeys:ks,initial,rounds,final:{round:0,ops:f},plain,plainHex:hex(plain),plainText:untxt(plain)}}

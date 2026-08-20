"use client";

import { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { getUserProgress, completeAlgorithm } from "@/lib/firebase";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Grid3X3,
  RotateCcw,
  ShieldCheck,
  Info,
  KeyRound,
  Lock,
} from "lucide-react";

/* ------------------------- AES Core Logic (AES-128) ------------------------- */

const SBOX = [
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
  0x8c,0xa1,0x89,0x0d,0xbf,0xe6,0x42,0x68,0x41,0x99,0x2d,0x0f,0xb0,0x54,0xbb,0x16
];

const RCON = [0x01,0x02,0x04,0x08,0x10,0x20,0x40,0x80,0x1b,0x36];

function rotWord(word) { return [word[1], word[2], word[3], word[0]]; }
function subWord(word) { return word.map(b => SBOX[b]); }
function xorWords(a, b) { return a.map((byte, i) => byte ^ b[i]); }

function keyExpansion(keyBytes) {
  const roundKeys = [];
  const Nk = 4, Nb = 4, Nr = 10;
  const w = [];
  for (let i = 0; i < Nk; i++) {
    w.push([keyBytes[4*i], keyBytes[4*i+1], keyBytes[4*i+2], keyBytes[4*i+3]]);
  }
  for (let i = Nk; i < Nb * (Nr + 1); i++) {
    let temp = w[i-1];
    if (i % Nk === 0) {
      temp = subWord(rotWord(temp));
      temp[0] ^= RCON[i/Nk - 1];
    }
    w.push(xorWords(w[i-Nk], temp));
  }
  for (let r = 0; r <= Nr; r++) {
    const roundKey = [];
    for (let c = 0; c < Nb; c++) {
      roundKey.push(...w[r*Nb + c]);
    }
    roundKeys.push(roundKey);
  }
  return roundKeys;
}

function subBytes(state) { return state.map(b => SBOX[b]); }

function shiftRows(state) {
  const s = state.slice();
  [s[1],s[5],s[9],s[13]] = [s[5],s[9],s[13],s[1]];
  [s[2],s[6],s[10],s[14]] = [s[10],s[14],s[2],s[6]];
  [s[3],s[7],s[11],s[15]] = [s[15],s[3],s[7],s[11]];
  return s;
}

function gmul(a, b) {
  let p = 0;
  for (let i = 0; i < 8; i++) {
    if (b & 1) p ^= a;
    const hi = a & 0x80;
    a <<= 1;
    if (hi) a ^= 0x1b;
    b >>= 1;
  }
  return p & 0xff;
}

function mixColumns(state) {
  const res = [];
  for (let c = 0; c < 4; c++) {
    const col = [state[c*4], state[c*4+1], state[c*4+2], state[c*4+3]];
    res[c*4]   = gmul(2,col[0]) ^ gmul(3,col[1]) ^ col[2] ^ col[3];
    res[c*4+1] = col[0] ^ gmul(2,col[1]) ^ gmul(3,col[2]) ^ col[3];
    res[c*4+2] = col[0] ^ col[1] ^ gmul(2,col[2]) ^ gmul(3,col[3]);
    res[c*4+3] = gmul(3,col[0]) ^ col[1] ^ col[2] ^ gmul(2,col[3]);
  }
  return res.map(b => b & 0xff);
}

function addRoundKey(state, rk) { return state.map((b,i) => b ^ rk[i]); }

function encryptBlock(plainBytes, keyBytes) {
  const rks = keyExpansion(keyBytes);
  const steps = [];
  let state = plainBytes.slice();
  steps.push({ op: "init", desc: "Initial plaintext block", before: null, after: state.slice() });

  state = addRoundKey(state, rks[0]);
  steps.push({ op: "addkey", round: 0, desc: "AddRoundKey with Round Key 0", before: steps[0].after, after: state.slice() });

  for (let round = 1; round <= 10; round++) {
    let beforeSub = state.slice();
    state = subBytes(state);
    steps.push({ op: "sub", round, desc: `SubBytes: each byte replaced via S-box`, before: beforeSub, after: state.slice() });

    let beforeShift = state.slice();
    state = shiftRows(state);
    steps.push({ op: "shift", round, desc: `ShiftRows: rows shifted left (row 1=1, row 2=2, row 3=3)`, before: beforeShift, after: state.slice() });

    if (round !== 10) {
      let beforeMix = state.slice();
      state = mixColumns(state);
      steps.push({ op: "mix", round, desc: `MixColumns: matrix multiplication per column`, before: beforeMix, after: state.slice() });
    }

    let beforeAdd = state.slice();
    state = addRoundKey(state, rks[round]);
    steps.push({ op: "addkey", round, desc: `AddRoundKey with Round Key ${round}`, before: beforeAdd, after: state.slice() });
  }

  return { steps, roundKeys: rks };
}

/* ------------------------- Utility Functions ------------------------- */

function stringToBytes(str, length = 16) {
  const bytes = Array.from(str).map(c => c.charCodeAt(0) % 256);
  while (bytes.length < length) bytes.push(0);
  return bytes.slice(0, length);
}

/* ------------------------- Visual Matrix ------------------------- */

function StateMatrix({ state, highlightIndices = [], title = "", animate = false }) {
  const grid = [];
  for (let row = 0; row < 4; row++) {
    const rowData = [];
    for (let col = 0; col < 4; col++) {
      const idx = col * 4 + row;
      rowData.push({
        hex: state[idx].toString(16).padStart(2, '0').toUpperCase(),
        highlight: highlightIndices.includes(idx)
      });
    }
    grid.push(rowData);
  }

  return (
    <div className="text-center">
      {title && <div className="fw-bold mb-2">{title}</div>}
      <div className="matrix-grid shadow-sm rounded-3 overflow-hidden border border-secondary" style={{ width: '220px', margin: '0 auto' }}>
        {grid.map((row, rIdx) => (
          <div key={rIdx} className="d-flex">
            {row.map((cell, cIdx) => (
              <div
                key={cIdx}
                className={`matrix-cell flex-grow-1 border-end border-bottom d-flex align-items-center justify-content-center ${cell.highlight ? 'bg-warning' : 'bg-white'} ${animate ? 'cell-animate' : ''}`}
                style={{ height: '45px', width: '25%', transition: 'all 0.4s ease' }}
              >
                <span className="fw-bold text-black" style={{ fontSize: '0.9rem' }}>{cell.hex}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------- S-box Demonstration Component ------------------------- */

function SBoxDemo({ inputBytes, outputBytes }) {
  // inputBytes and outputBytes are 16-byte arrays
  // Show a grid of 16 small cells with original -> substituted
  return (
    <div className="row g-2 mt-2">
      {inputBytes.map((byte, idx) => (
        <div key={idx} className="col-3 col-md-2">
          <div className="d-flex align-items-center justify-content-center gap-1">
            <span className="badge bg-light text-dark">{byte.toString(16).padStart(2, '0').toUpperCase()}</span>
            <i className="bi bi-arrow-right text-primary"></i>
            <span className="badge bg-warning text-dark">{outputBytes[idx].toString(16).padStart(2, '0').toUpperCase()}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ------------------------- AES Explanation Component ------------------------- */

function AESExplanation({ plaintext }) {
  const plainBytes = stringToBytes(plaintext);
  const firstByte = plainBytes[0];
  const sboxValue = SBOX[firstByte];

  return (
    <div className="card shadow-sm border-0 rounded-4 mb-4">
      <div className="card-body p-4">
        <h4 className="fw-bold mb-4"><Info size={20} className="me-2" />How AES Works</h4>
        
        <div className="mb-4">
          <h5 className="fw-bold">1. Plaintext → Bytes</h5>
          <p className="mb-2">Your sentence is converted to bytes using character codes (ASCII). For example:</p>
          <div className="table-responsive">
            <table className="table table-bordered table-striped table-primary table-sm">
              <thead className="table-dark">
                <tr>
                  <th>Character</th>
                  <th>ASCII</th>
                  <th>Hex</th>
                </tr>
              </thead>
              <tbody>
                {plaintext.split('').slice(0, 16).map((char, i) => (
                  <tr key={i}>
                    <td className="fw-bold">{char === ' ' ? '(space)' : char}</td>
                    <td>{char.charCodeAt(0)}</td>
                    <td className="text-primary fw-bold">{plainBytes[i].toString(16).padStart(2, '0').toUpperCase()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="fst-italic small">If the text is shorter than 16 bytes, it is padded with zeros. Longer text is truncated to 16 bytes.</p>
        </div>

        <div className="mb-4">
          <h5 className="fw-bold">2. Form the State Matrix (Column‑Major)</h5>
          <p className="mb-2">The 16 bytes are arranged into a 4×4 matrix, filling columns first:</p>
          <div className="row">
            <div className="col-md-6">
              <StateMatrix state={plainBytes} title="Plaintext State Matrix" />
            </div>
          </div>
          <p className="fst-italic small mt-2">Index 0 → Row 0, Column 0; Index 1 → Row 1, Column 0; Index 4 → Row 0, Column 1, etc.</p>
        </div>

        <div className="mb-4">
          <h5 className="fw-bold">3. SubBytes (S‑box Substitution)</h5>
          <p className="mb-2">Each byte is replaced by a value from the AES S‑box lookup table. This provides non‑linearity.</p>
          <div className="row">
            <div className="col-md-6">
              <div className="alert alert-secondary p-2">
                <strong>Example:</strong> Byte <code>{firstByte.toString(16).padStart(2, '0').toUpperCase()}</code> (from your plaintext) becomes <code>{sboxValue.toString(16).padStart(2, '0').toUpperCase()}</code>.
              </div>
            </div>
          </div>
          <p className="fst-italic small">The S‑box is a fixed 16×16 table; you can see it in the visualizer below when SubBytes step is highlighted.</p>
        </div>

        <div>
          <h5 className="fw-bold">4. Rounds: ShiftRows, MixColumns, AddRoundKey</h5>
          <ul>
            <li><strong>ShiftRows:</strong> Cyclically shift each row left by its row index (0,1,2,3).</li>
            <li><strong>MixColumns:</strong> Multiply each column with a fixed matrix over GF(2⁸) to diffuse the data.</li>
            <li><strong>AddRoundKey:</strong> XOR the state with the round key derived from the original key via key schedule.</li>
          </ul>
          <p className="fst-italic small">The process repeats for 10 rounds (AES‑128), skipping MixColumns in the final round.</p>
        </div>
      </div>
    </div>
  );
}

/* ------------------------- Main Component ------------------------- */

export default function AESPage() {
  const { user } = useAuth();
  const [completed, setCompleted] = useState(false);
  const [points, setPoints] = useState(0);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const [plaintext, setPlaintext] = useState("I love NLP");
  const [key, setKey] = useState("Robin Hossain");
  const [showKeySchedule, setShowKeySchedule] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [lessonCompleted, setLessonCompleted] = useState(false);

  const examplePairs = [
    { plaintext: "I love NLP", key: "Robin Hossain" },
    { plaintext: "Two One Nine Two", key: "Thats my Kung Fu" },
    { plaintext: "Cryptography", key: "CipherLab" },
    { plaintext: "Hello World", key: "Security" },
  ];

  const { steps, roundKeys } = useMemo(() => {
    const keyBytes = stringToBytes(key);
    const plainBytes = stringToBytes(plaintext);
    return encryptBlock(plainBytes, keyBytes);
  }, [plaintext, key]);

  const currentStep = steps[stepIndex];

  const changedIndices = useMemo(() => {
    if (!currentStep || !currentStep.before) return [];
    const changed = [];
    for (let i = 0; i < 16; i++) {
      if (currentStep.before[i] !== currentStep.after[i]) {
        changed.push(i);
      }
    }
    return changed;
  }, [currentStep]);

  useEffect(() => {
    if (user) {
      getUserProgress(user.uid).then((prog) => {
        setCompleted(prog.completedAlgorithms.includes("aes"));
        setPoints(prog.points);
      });
    }
  }, [user]);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleComplete = async () => {
    if (!user || completed || saving) return;
    setSaving(true);
    const result = await completeAlgorithm(user.uid, "aes", 10);
    setSaving(false);
    if (result.success) {
      setCompleted(true);
      setPoints(prev => prev + 10);
      showToast("🎉 Great job! You earned 10 points.", "success");
    } else {
      showToast(result.message || "Could not save progress.", "error");
    }
  };

  const nextStep = () => {
    if (stepIndex < steps.length - 1) {
      setStepIndex(stepIndex + 1);
    } else {
      setLessonCompleted(true);
    }
  };

  const prevStep = () => {
    if (stepIndex > 0) {
      setStepIndex(stepIndex - 1);
      setLessonCompleted(false);
    }
  };

  const resetLesson = () => {
    setStepIndex(0);
    setLessonCompleted(false);
  };

  const operationMeta = {
    init: { icon: Info, color: 'text-secondary' },
    sub: { icon: ShieldCheck, color: 'text-primary' },
    shift: { icon: RotateCcw, color: 'text-info' },
    mix: { icon: Grid3X3, color: 'text-success' },
    addkey: { icon: KeyRound, color: 'text-warning' },
  };
  const OpIcon = operationMeta[currentStep?.op]?.icon || Info;
  const opColor = operationMeta[currentStep?.op]?.color || 'text-muted';

  const renderKeySchedule = () => (
    <div className="mt-3">
      <h5 className="fw-bold mb-3">Round Keys (Key Expansion)</h5>
      <div className="table-responsive">
        <table className="table table-bordered table-sm table-hover">
          <thead className="table-dark">
            <tr>
              <th>Round</th>
              <th>Key Bytes (Hex)</th>
            </tr>
          </thead>
          <tbody>
            {roundKeys.map((rk, idx) => (
              <tr key={idx}>
                <td className="fw-bold">Round {idx}</td>
                <td>
                  {rk.map((b, i) => (
                    <span key={i} className="badge bg-light text-dark me-1">
                      {b.toString(16).padStart(2, '0').toUpperCase()}
                    </span>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="aes-page bg-light min-vh-100">
      {toast && (
        <div className="toast-notification" style={{ position: "fixed", top: 20, right: 20, zIndex: 9999 }}>
          <div className={`alert alert-${toast.type === "success" ? "success" : "danger"} shadow-lg`}>
            {toast.message}
          </div>
        </div>
      )}

      {/* Hero Banner */}
      <section className="hero-banner">
        <div className="hero-bg-pattern"></div>
        <div className="floating-letters">
          <span className="floating-letter" style={{ top: "10%", left: "5%", animationDelay: "0s" }}>A</span>
          <span className="floating-letter" style={{ top: "20%", left: "90%", animationDelay: "0.5s" }}>E</span>
          <span className="floating-letter" style={{ top: "60%", left: "8%", animationDelay: "1s" }}>S</span>
        </div>
        <div className="container hero-content">
          <h1 className="hero-title">AES Cipher</h1>
          <p className="hero-subtitle fst-italic">
            Advanced Encryption Standard – Interactive Visualizer
          </p>
          {completed && (
            <span className="badge bg-success fs-6">
              <i className="bi bi-star-fill me-1"></i> Completed
            </span>
          )}
        </div>
        <div className="scroll-indicator">
          <span></span><span></span><span></span>
        </div>
      </section>

      {/* Main Content */}
      <div className="container py-5">
        {/* Input Section */}
        <div className="card shadow-lg border-0 rounded-4 mb-4">
          <div className="card-body p-4">
            <h4 className="fw-bold mb-3"><Lock size={20} className="me-2" />Configure Encryption</h4>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label fw-bold">Plaintext Sentence (16 bytes)</label>
                <input
                  type="text"
                  className="form-control"
                  value={plaintext}
                  onChange={(e) => setPlaintext(e.target.value)}
                  placeholder="Enter plaintext (16 chars)"
                />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-bold">Key (16 bytes)</label>
                <input
                  type="text"
                  className="form-control"
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                  placeholder="Enter key (16 chars)"
                />
              </div>
              <div className="col-12">
                <p className="fst-italic text-muted small mb-2">
                  * Input will be truncated or padded to exactly 16 bytes for AES-128 demonstration.
                </p>
                <div className="d-flex flex-wrap gap-2">
                  <span className="fw-bold">Examples:</span>
                  {examplePairs.map((pair, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className="btn btn-sm btn-outline-secondary rounded-pill fw-bold"
                      onClick={() => {
                        setPlaintext(pair.plaintext);
                        setKey(pair.key);
                        resetLesson();
                      }}
                    >
                      {pair.plaintext} / {pair.key}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Explanation Section */}
        <AESExplanation plaintext={plaintext} />

        {/* Encryption Steps */}
        <div className="card shadow-lg border-0 rounded-4 mb-4">
          <div className="card-body p-4 p-md-5">
            <h3 className="fw-bold mb-3">AES Encryption Visualizer</h3>
            <p className="fst-italic fw-bold text-dark mb-4">
              Click through the steps to see how the state matrix evolves. Yellow cells highlight changed bytes.
            </p>

            <div className="progress mb-4" style={{ height: "25px" }}>
              <div
                className="progress-bar progress-bar-striped progress-bar-animated"
                role="progressbar"
                style={{ width: `${((stepIndex + 1) / steps.length) * 100}%` }}
              >
                Step {stepIndex + 1} / {steps.length}
              </div>
            </div>

            <div className="text-center mb-3">
              <h4 className="fw-bold mb-2">
                <OpIcon size={22} className={`me-2 ${opColor}`} />
                {currentStep?.desc}
              </h4>
            </div>

            {/* S‑box Mapping Panel (shown only during SubBytes) */}
            {currentStep?.op === "sub" && currentStep.before && (
              <div className="alert alert-primary mb-4">
                <h5 className="fw-bold">S‑box Substitution Detail</h5>
                <p className="mb-2">Each byte is replaced using the S‑box table:</p>
                <SBoxDemo inputBytes={currentStep.before} outputBytes={currentStep.after} />
              </div>
            )}

            <div className="row justify-content-center align-items-center">
              <div className="col-md-4 col-6 mb-3">
                <StateMatrix
                  state={currentStep?.before || (stepIndex === 0 ? stringToBytes(plaintext) : currentStep?.before)}
                  title={currentStep?.before ? "Before" : "Plaintext"}
                />
              </div>
              <div className="col-md-1 col-2 d-flex justify-content-center mb-3">
                <i className="bi bi-arrow-right fs-1 text-primary" />
              </div>
              <div className="col-md-4 col-6 mb-3">
                <StateMatrix
                  state={currentStep?.after}
                  highlightIndices={changedIndices}
                  title={stepIndex === steps.length - 1 ? "Ciphertext" : "After"}
                  animate
                />
              </div>
            </div>

            {changedIndices.length > 0 && (
              <div className="text-center mb-4">
                <span className="badge bg-warning text-dark p-2">
                  Yellow cells = changed bytes ({changedIndices.length})
                </span>
              </div>
            )}

            <div className="d-flex justify-content-between mt-4">
              <button
                className="btn btn-outline-primary fw-bold"
                onClick={prevStep}
                disabled={stepIndex === 0}
              >
                <ArrowLeft size={18} /> Previous
              </button>
              {!lessonCompleted ? (
                <button className="btn btn-primary fw-bold" onClick={nextStep}>
                  Next <ArrowRight size={18} />
                </button>
              ) : (
                <span className="badge bg-success fs-6">
                  <CheckCircle2 size={18} /> Lesson Completed
                </span>
              )}
            </div>

            {lessonCompleted && (
              <div className="text-center mt-4">
                <button
                  className="btn btn-success btn-lg rounded-pill px-5 fw-bold"
                  onClick={handleComplete}
                  disabled={completed || !user || saving}
                >
                  {saving ? "Saving..." : completed ? "Already Completed" : "Mark as Completed (+10 pts)"}
                </button>
                {!user && <p className="text-muted fw-bold mt-2"><a href="/login">Sign in</a> to earn points.</p>}
              </div>
            )}

            <div className="text-center mt-3">
              <button className="btn btn-link fw-bold" onClick={resetLesson}>
                <RotateCcw size={16} className="me-1" /> Reset Steps
              </button>
            </div>
          </div>
        </div>

        {/* Key Schedule Toggle */}
        <div className="text-center mb-4">
          <button
            className="btn btn-outline-secondary fw-bold"
            onClick={() => setShowKeySchedule(!showKeySchedule)}
          >
            <KeyRound size={18} className="me-2" />
            {showKeySchedule ? "Hide Key Schedule" : "Show Key Schedule"}
          </button>
        </div>
        {showKeySchedule && (
          <div className="card shadow-sm border-0 rounded-4 mb-4">
            <div className="card-body p-4">
              {renderKeySchedule()}
            </div>
          </div>
        )}

        {/* Jump to Step */}
        <div className="card mt-4 shadow-sm border-0 rounded-4">
          <div className="card-body p-4">
            <h5 className="fw-bold mb-3">Jump to Step</h5>
            <div className="d-flex flex-wrap gap-2">
              {steps.map((s, idx) => (
                <button
                  key={idx}
                  className={`btn btn-sm ${idx === stepIndex ? "btn-primary" : "btn-outline-secondary"} rounded-pill fw-bold`}
                  onClick={() => { setStepIndex(idx); setLessonCompleted(false); }}
                >
                  {idx === 0 ? "Init" : `${s.desc.split(' ')[0]} ${s.round ? `R${s.round}` : ''}`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Prev/Next algorithm */}
        <div className="d-flex justify-content-between mt-5">
          <a href="/learn/playfair" className="btn btn-outline-primary btn-lg rounded-pill px-4 fw-bold">
            <ArrowLeft size={18} /> Previous: Playfair
          </a>
          {completed ? (
            <a href="/learn/des" className="btn btn-primary btn-lg rounded-pill px-5 fw-bold">
              Next: DES <ArrowRight size={18} />
            </a>
          ) : (
            <button className="btn btn-secondary btn-lg rounded-pill px-5 fw-bold" disabled>
              Next: DES <ArrowRight size={18} />
            </button>
          )}
        </div>
      </div>

      <style jsx>{`
        .hero-banner {
          position: relative;
          height: 55vh;
          min-height: 350px;
          background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 40%, #2563eb 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }
        .hero-bg-pattern {
          position: absolute;
          inset: 0;
          background-image: radial-gradient(circle at 20% 50%, rgba(255,255,255,0.1) 0%, transparent 50%),
                            radial-gradient(circle at 80% 20%, rgba(255,255,255,0.05) 0%, transparent 50%);
          animation: pulse 5s ease-in-out infinite;
        }
        @keyframes pulse { 0%,100% { opacity:0.5; } 50% { opacity:1; } }
        .hero-content { position: relative; z-index: 2; text-align: center; color: white; }
        .hero-title {
          font-size: 5rem; font-weight: 900; margin-bottom: 0.5rem;
          background: linear-gradient(90deg, #fff, #e0e7ff);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
          animation: fadeInDown 1s ease;
        }
        .hero-subtitle { font-size: 1.8rem; opacity: 0.9; animation: fadeInUp 1s ease 0.2s both; }
        @keyframes fadeInDown { from { opacity:0; transform: translateY(-40px); } to { opacity:1; transform: translateY(0); } }
        @keyframes fadeInUp { from { opacity:0; transform: translateY(40px); } to { opacity:1; transform: translateY(0); } }
        .floating-letters { position: absolute; inset:0; pointer-events:none; }
        .floating-letter {
          position: absolute; font-size:4rem; font-weight:bold; color: rgba(255,255,255,0.15);
          animation: float 8s ease-in-out infinite;
        }
        @keyframes float { 0%,100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-40px) rotate(15deg); } }
        .scroll-indicator { position:absolute; bottom:20px; left:50%; transform:translateX(-50%); display:flex; flex-direction:column; align-items:center; gap:4px; }
        .scroll-indicator span {
          display:block; width:10px; height:10px; border-right:2px solid white; border-bottom:2px solid white;
          transform: rotate(45deg); animation: scrollAnim 1.5s infinite;
        }
        .scroll-indicator span:nth-child(2) { animation-delay:0.2s; }
        .scroll-indicator span:nth-child(3) { animation-delay:0.4s; }
        @keyframes scrollAnim { 0% { opacity:0; transform:rotate(45deg) translate(0,0); } 50% { opacity:1; } 100% { opacity:0; transform:rotate(45deg) translate(10px,10px); } }
        .card { transition: box-shadow 0.3s ease, transform 0.3s ease; }
        .card:hover { box-shadow: 0 15px 30px rgba(0,0,0,0.15) !important; transform: translateY(-8px); }
        .toast-notification { animation: slideIn 0.3s ease-out; }
        @keyframes slideIn { from { transform: translateX(100%); opacity:0; } to { transform: translateX(0); opacity:1; } }
        .matrix-cell { transition: all 0.4s ease; }
        .matrix-cell.cell-animate { animation: cellPop 0.4s ease; }
        @keyframes cellPop {
          0% { transform: scale(0.8); opacity: 0.5; }
          100% { transform: scale(1); opacity: 1; }
        }
        @media (max-width: 768px) {
          .hero-title { font-size: 3rem; }
          .hero-subtitle { font-size: 1.4rem; }
          .floating-letter { font-size: 2.5rem; }
          .matrix-grid { width: 180px !important; }
          .matrix-cell { height: 40px !important; font-size: 0.8rem !important; }
        }
      `}</style>
    </div>
  );
}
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
  ListOrdered,
  Layers,
} from "lucide-react";

/* ------------------------- DES Tables ------------------------- */
const IP = [
  58, 50, 42, 34, 26, 18, 10, 2,
  60, 52, 44, 36, 28, 20, 12, 4,
  62, 54, 46, 38, 30, 22, 14, 6,
  64, 56, 48, 40, 32, 24, 16, 8,
  57, 49, 41, 33, 25, 17, 9, 1,
  59, 51, 43, 35, 27, 19, 11, 3,
  61, 53, 45, 37, 29, 21, 13, 5,
  63, 55, 47, 39, 31, 23, 15, 7,
];

const FP = [
  40, 8, 48, 16, 56, 24, 64, 32,
  39, 7, 47, 15, 55, 23, 63, 31,
  38, 6, 46, 14, 54, 22, 62, 30,
  37, 5, 45, 13, 53, 21, 61, 29,
  36, 4, 44, 12, 52, 20, 60, 28,
  35, 3, 43, 11, 51, 19, 59, 27,
  34, 2, 42, 10, 50, 18, 58, 26,
  33, 1, 41, 9, 49, 17, 57, 25,
];

const E = [
  32, 1, 2, 3, 4, 5,
  4, 5, 6, 7, 8, 9,
  8, 9, 10, 11, 12, 13,
  12, 13, 14, 15, 16, 17,
  16, 17, 18, 19, 20, 21,
  20, 21, 22, 23, 24, 25,
  24, 25, 26, 27, 28, 29,
  28, 29, 30, 31, 32, 1,
];

const P = [
  16, 7, 20, 21,
  29, 12, 28, 17,
  1, 15, 23, 26,
  5, 18, 31, 10,
  2, 8, 24, 14,
  32, 27, 3, 9,
  19, 13, 30, 6,
  22, 11, 4, 25,
];

const SBOXES = [
  // S1
  [
    [14,4,13,1,2,15,11,8,3,10,6,12,5,9,0,7],
    [0,15,7,4,14,2,13,1,10,6,12,11,9,5,3,8],
    [4,1,14,8,13,6,2,11,15,12,9,7,3,10,5,0],
    [15,12,8,2,4,9,1,7,5,11,3,14,10,0,6,13],
  ],
  // S2
  [
    [15,1,8,14,6,11,3,4,9,7,2,13,12,0,5,10],
    [3,13,4,7,15,2,8,14,12,0,1,10,6,9,11,5],
    [0,14,7,11,10,4,13,1,5,8,12,6,9,3,2,15],
    [13,8,10,1,3,15,4,2,11,6,7,12,0,5,14,9],
  ],
  // S3
  [
    [10,0,9,14,6,3,15,5,1,13,12,7,11,4,2,8],
    [13,7,0,9,3,4,6,10,2,8,5,14,12,11,15,1],
    [13,6,4,9,8,15,3,0,11,1,2,12,5,10,14,7],
    [1,10,13,0,6,9,8,7,4,15,14,3,11,5,2,12],
  ],
  // S4
  [
    [7,13,14,3,0,6,9,10,1,2,8,5,11,12,4,15],
    [13,8,11,5,6,15,0,3,4,7,2,12,1,10,14,9],
    [10,6,9,0,12,11,7,13,15,1,3,14,5,2,8,4],
    [3,15,0,6,10,1,13,8,9,4,5,11,12,7,2,14],
  ],
  // S5
  [
    [2,12,4,1,7,10,11,6,8,5,3,15,13,0,14,9],
    [14,11,2,12,4,7,13,1,5,0,15,10,3,9,8,6],
    [4,2,1,11,10,13,7,8,15,9,12,5,6,3,0,14],
    [11,8,12,7,1,14,2,13,6,15,0,9,10,4,5,3],
  ],
  // S6
  [
    [12,1,10,15,9,2,6,8,0,13,3,4,14,7,5,11],
    [10,15,4,2,7,12,9,5,6,1,13,14,0,11,3,8],
    [9,14,15,5,2,8,12,3,7,0,4,10,1,13,11,6],
    [4,3,2,12,9,5,15,10,11,14,1,7,6,0,8,13],
  ],
  // S7
  [
    [4,11,2,14,15,0,8,13,3,12,9,7,5,10,6,1],
    [13,0,11,7,4,9,1,10,14,3,5,12,2,15,8,6],
    [1,4,11,13,12,3,7,14,10,15,6,8,0,5,9,2],
    [6,11,13,8,1,4,10,7,9,5,0,15,14,2,3,12],
  ],
  // S8
  [
    [13,2,8,4,6,15,11,1,10,9,3,14,5,0,12,7],
    [1,15,13,8,10,3,7,4,12,5,6,11,0,14,9,2],
    [7,11,4,1,9,12,14,2,0,6,10,13,15,3,5,8],
    [2,1,14,7,4,10,8,13,15,12,9,0,3,5,6,11],
  ],
];

const PC1 = [
  57,49,41,33,25,17,9,
  1,58,50,42,34,26,18,
  10,2,59,51,43,35,27,
  19,11,3,60,52,44,36,
  63,55,47,39,31,23,15,
  7,62,54,46,38,30,22,
  14,6,61,53,45,37,29,
  21,13,5,28,20,12,4,
];

const PC2 = [
  14,17,11,24,1,5,
  3,28,15,6,21,10,
  23,19,12,4,26,8,
  16,7,27,20,13,2,
  41,52,31,37,47,55,
  30,40,51,45,33,48,
  44,49,39,56,34,53,
  46,42,50,36,29,32,
];

const SHIFTS = [1,1,2,2,2,2,2,2,1,2,2,2,2,2,2,1];

/* ------------------------- Utility Functions ------------------------- */

function stringToBinary(str, length = 64) {
  const bytes = Array.from(str).map(c => c.charCodeAt(0) % 256);
  const bits = [];
  for (let i = 0; i < 8; i++) {
    const byte = bytes[i] || 0;
    for (let j = 7; j >= 0; j--) {
      bits.push((byte >> j) & 1);
    }
  }
  return bits.slice(0, length);
}

function permute(bits, table) {
  return table.map(index => bits[index - 1]);
}

function xorBits(a, b) {
  return a.map((bit, i) => bit ^ b[i]);
}

function rotateLeft(bits, n) {
  return bits.slice(n).concat(bits.slice(0, n));
}

function getSBoxValue(sboxIndex, sixBits) {
  const row = (sixBits[0] << 1) | sixBits[5];
  const col = (sixBits[1] << 3) | (sixBits[2] << 2) | (sixBits[3] << 1) | sixBits[4];
  const value = SBOXES[sboxIndex][row][col];
  return [(value >> 3) & 1, (value >> 2) & 1, (value >> 1) & 1, value & 1];
}

function keySchedule(keyBits) {
  const keyPlus = permute(keyBits, PC1);
  let C = keyPlus.slice(0, 28);
  let D = keyPlus.slice(28);
  const roundKeys = [];
  const keySteps = [];

  for (let round = 0; round < 16; round++) {
    C = rotateLeft(C, SHIFTS[round]);
    D = rotateLeft(D, SHIFTS[round]);
    const combined = C.concat(D);
    const roundKey = permute(combined, PC2);
    roundKeys.push(roundKey);
    keySteps.push({
      round: round + 1,
      C: C.slice(),
      D: D.slice(),
      roundKey: roundKey.slice(),
    });
  }
  return { roundKeys, keySteps };
}

function desEncrypt(plainBits, keyBits) {
  const { roundKeys, keySteps } = keySchedule(keyBits);
  const steps = [];

  let bits = permute(plainBits, IP);
  steps.push({ op: "ip", desc: "Initial Permutation (IP)", before: plainBits, after: bits });

  let L = bits.slice(0, 32);
  let R = bits.slice(32);

  for (let round = 0; round < 16; round++) {
    const expandedR = permute(R, E);
    steps.push({ op: "e", round: round + 1, desc: `Round ${round+1}: Expansion E(R)`, before: R, after: expandedR });

    const xorERoundKey = xorBits(expandedR, roundKeys[round]);
    steps.push({ op: "xor", round: round + 1, desc: `Round ${round+1}: XOR with Round Key ${round+1}`, before: expandedR, after: xorERoundKey });

    const sboxOutput = [];
    for (let i = 0; i < 8; i++) {
      const sixBits = xorERoundKey.slice(i * 6, i * 6 + 6);
      const fourBits = getSBoxValue(i, sixBits);
      sboxOutput.push(...fourBits);
    }
    steps.push({ op: "sbox", round: round + 1, desc: `Round ${round+1}: S-box Substitution`, before: xorERoundKey, after: sboxOutput });

    const permutedSbox = permute(sboxOutput, P);
    steps.push({ op: "p", round: round + 1, desc: `Round ${round+1}: Permutation P`, before: sboxOutput, after: permutedSbox });

    const newR = xorBits(L, permutedSbox);
    steps.push({ op: "xor2", round: round + 1, desc: `Round ${round+1}: XOR with Left Half`, before: L, after: newR });

    L = R;
    R = newR;
  }

  // Swap and final permutation
  const combined = R.concat(L);
  const cipherBits = permute(combined, FP);
  steps.push({ op: "fp", desc: "Final Permutation (FP)", before: combined, after: cipherBits });

  return { steps, keySteps, cipherBits };
}

function bitsToHex(bits) {
  const hex = [];
  for (let i = 0; i < bits.length; i += 4) {
    const nibble = (bits[i]<<3) | (bits[i+1]<<2) | (bits[i+2]<<1) | bits[i+3];
    hex.push(nibble.toString(16).toUpperCase());
  }
  return hex.join("");
}

/* ------------------------- Visual Components ------------------------- */

function StateBits({ bits, highlight = [], title = "", maxBits = 64 }) {
  return (
    <div className="text-center">
      {title && <div className="fw-bold mb-2">{title}</div>}
      <div className="d-flex flex-wrap justify-content-center gap-1">
        {bits.map((bit, idx) => (
          <span
            key={idx}
            className={`badge ${highlight.includes(idx) ? "bg-warning text-dark" : "bg-light text-dark"} me-1`}
            style={{ fontSize: "0.75rem", minWidth: "24px" }}
          >
            {bit}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------- Main Component ------------------------- */

export default function DESPage() {
  const { user } = useAuth();
  const [completed, setCompleted] = useState(false);
  const [points, setPoints] = useState(0);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const [plaintext, setPlaintext] = useState("Hello123");
  const [key, setKey] = useState("Key12345");
  const [showKeySchedule, setShowKeySchedule] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [lessonCompleted, setLessonCompleted] = useState(false);

  const examplePairs = [
    { plaintext: "Hello123", key: "Key12345" },
    { plaintext: "Cipher12", key: "Secret78" },
    { plaintext: "TextABCD", key: "Passw0rd" },
  ];

  const plainBits = useMemo(() => stringToBinary(plaintext), [plaintext]);
  const keyBits = useMemo(() => stringToBinary(key), [key]);

  const { steps, keySteps, cipherBits } = useMemo(() => {
    return desEncrypt(plainBits, keyBits);
  }, [plainBits, keyBits]);

  const currentStep = steps[stepIndex];

  // Determine current round if applicable
  const currentRound = currentStep?.round || null;

  // Find first step index for a given round
  const firstStepOfRound = (round) => {
    return steps.findIndex(step => step.round === round);
  };

  // Jump to specific round
  const jumpToRound = (round) => {
    const idx = firstStepOfRound(round);
    if (idx !== -1) {
      setStepIndex(idx);
      setLessonCompleted(false);
    }
  };

  const changedIndices = useMemo(() => {
    if (!currentStep || !currentStep.before) return [];
    const changed = [];
    const maxLen = Math.max(currentStep.before.length, currentStep.after.length);
    for (let i = 0; i < maxLen; i++) {
      if (currentStep.before[i] !== currentStep.after[i]) {
        changed.push(i);
      }
    }
    return changed;
  }, [currentStep]);

  useEffect(() => {
    if (user) {
      getUserProgress(user.uid).then((prog) => {
        setCompleted(prog.completedAlgorithms.includes("des"));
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
    const result = await completeAlgorithm(user.uid, "des", 10);
    setSaving(false);
    if (result.success) {
      setCompleted(true);
      setPoints(prev => prev + 10);
      showToast("DES lesson completed. You earned 10 points.", "success");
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
    ip: { icon: Info, color: 'text-secondary' },
    e: { icon: Grid3X3, color: 'text-primary' },
    xor: { icon: Lock, color: 'text-warning' },
    sbox: { icon: ShieldCheck, color: 'text-success' },
    p: { icon: RotateCcw, color: 'text-info' },
    xor2: { icon: KeyRound, color: 'text-danger' },
    fp: { icon: Info, color: 'text-secondary' },
  };
  const OpIcon = operationMeta[currentStep?.op]?.icon || Info;
  const opColor = operationMeta[currentStep?.op]?.color || 'text-muted';

  const renderKeySchedule = () => (
    <div className="mt-3">
      <h5 className="fw-bold mb-3">Round Keys (Key Schedule)</h5>
      <div className="table-responsive">
        <table className="table table-bordered table-sm table-hover">
          <thead className="table-dark">
            <tr>
              <th>Round</th>
              <th>Key (Hex)</th>
            </tr>
          </thead>
          <tbody>
            {keySteps.map((ks, idx) => (
              <tr key={idx} className={currentRound === idx + 1 ? "table-active" : ""}>
                <td className="fw-bold">Round {idx + 1}</td>
                <td>
                  <span className="badge bg-light text-dark">
                    {bitsToHex(ks.roundKey)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="des-page bg-light min-vh-100">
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
          <span className="floating-letter" style={{ top: "10%", left: "5%", animationDelay: "0s" }}>D</span>
          <span className="floating-letter" style={{ top: "20%", left: "90%", animationDelay: "0.5s" }}>E</span>
          <span className="floating-letter" style={{ top: "60%", left: "8%", animationDelay: "1s" }}>S</span>
        </div>
        <div className="container hero-content">
          <h1 className="hero-title">DES Cipher</h1>
          <p className="hero-subtitle fst-italic">
            Data Encryption Standard – Visualized Step by Step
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
            <h4 className="fw-bold mb-3"><Lock size={20} className="me-2" />Configure DES Encryption</h4>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label fw-bold">Plaintext (8 characters, 64 bits)</label>
                <input
                  type="text"
                  className="form-control"
                  value={plaintext}
                  onChange={(e) => setPlaintext(e.target.value)}
                  placeholder="Enter plaintext (8 chars)"
                />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-bold">Key (8 characters, 64 bits)</label>
                <input
                  type="text"
                  className="form-control"
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                  placeholder="Enter key (8 chars)"
                />
              </div>
              <div className="col-12">
                <p className="fst-italic text-muted small mb-2">
                  * Input will be truncated or padded to 64 bits for DES demonstration.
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

        {/* Encryption Steps */}
        <div className="card shadow-lg border-0 rounded-4 mb-4">
          <div className="card-body p-4 p-md-5">
            <h3 className="fw-bold mb-3">DES Encryption Visualizer</h3>
            <p className="fst-italic fw-bold text-dark mb-4">
              Click through each operation to see how the 64‑bit block evolves.
            </p>

            {/* Round Navigation Bar */}
            <div className="d-flex flex-wrap gap-2 mb-4 align-items-center">
              <span className="fw-bold me-2">Jump to Round:</span>
              {Array.from({ length: 16 }, (_, i) => i + 1).map(round => (
                <button
                  key={round}
                  className={`btn btn-sm ${currentRound === round ? "btn-primary" : "btn-outline-secondary"} rounded-pill fw-bold`}
                  onClick={() => jumpToRound(round)}
                >
                  {round}
                </button>
              ))}
              <button
                className={`btn btn-sm ${stepIndex === 0 ? "btn-primary" : "btn-outline-secondary"} rounded-pill fw-bold`}
                onClick={() => setStepIndex(0)}
              >
                IP
              </button>
              <button
                className={`btn btn-sm ${stepIndex === steps.length - 1 ? "btn-primary" : "btn-outline-secondary"} rounded-pill fw-bold`}
                onClick={() => setStepIndex(steps.length - 1)}
              >
                FP
              </button>
            </div>

            {/* Current Round Indicator */}
            {currentRound && (
              <div className="alert alert-info py-2 px-3 mb-4">
                <strong>Round {currentRound}</strong> of 16
                <span className="ms-2">| Round Key: {bitsToHex(keySteps[currentRound - 1].roundKey)}</span>
              </div>
            )}

            {/* Progress */}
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

            {/* State Comparison */}
            <div className="row justify-content-center align-items-center">
              <div className="col-md-5 col-12 mb-3">
                <StateBits
                  bits={currentStep?.before || []}
                  title="Before"
                />
              </div>
              <div className="col-md-1 col-2 d-flex justify-content-center mb-3">
                <i className="bi bi-arrow-right fs-1 text-primary" />
              </div>
              <div className="col-md-5 col-12 mb-3">
                <StateBits
                  bits={currentStep?.after || []}
                  highlight={changedIndices}
                  title="After"
                />
              </div>
            </div>

            {/* Changed bits legend */}
            {changedIndices.length > 0 && (
              <div className="text-center mb-4">
                <span className="badge bg-warning text-dark p-2">
                  Yellow bits = changed ({changedIndices.length})
                </span>
              </div>
            )}

            {/* Navigation */}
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

            {/* Completion */}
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

            {/* Final ciphertext display */}
            {lessonCompleted && (
              <div className="alert alert-success mt-4">
                <strong>Ciphertext (Hex):</strong> {bitsToHex(cipherBits)}
              </div>
            )}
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
            <h5 className="fw-bold mb-3">Jump to Specific Step</h5>
            <div className="d-flex flex-wrap gap-2">
              {steps.map((s, idx) => (
                <button
                  key={idx}
                  className={`btn btn-sm ${idx === stepIndex ? "btn-primary" : "btn-outline-secondary"} rounded-pill fw-bold`}
                  onClick={() => { setStepIndex(idx); setLessonCompleted(false); }}
                >
                  {idx === 0 ? "IP" : idx === steps.length - 1 ? "FP" : `${s.desc.split(' ')[0]} ${s.round ? `R${s.round}` : ''}`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Prev/Next algorithm */}
        <div className="d-flex justify-content-between mt-5">
          <a href="/learn/aes" className="btn btn-outline-primary btn-lg rounded-pill px-4 fw-bold">
            <ArrowLeft size={18} /> Previous: AES
          </a>
          {completed ? (
            <a href="/learn/rsa" className="btn btn-primary btn-lg rounded-pill px-5 fw-bold">
              Next: RSA <ArrowRight size={18} />
            </a>
          ) : (
            <button className="btn btn-secondary btn-lg rounded-pill px-5 fw-bold" disabled>
              Next: RSA <ArrowRight size={18} />
            </button>
          )}
        </div>
      </div>

      {/* CSS Animations */}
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
        @media (max-width: 768px) {
          .hero-title { font-size: 3rem; }
          .hero-subtitle { font-size: 1.4rem; }
          .floating-letter { font-size: 2.5rem; }
        }
      `}</style>
    </div>
  );
}
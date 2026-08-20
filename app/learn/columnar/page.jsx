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
  Lock,
  ListOrdered,
  KeyRound,
} from "lucide-react";

/* ------------------------- Columnar Transposition Logic ------------------------- */

function normalizeText(text) {
  return text.toUpperCase().replace(/[^A-Z]/g, "");
}

function getColumnOrder(key) {
  const cleanKey = normalizeText(key);
  if (!cleanKey) return [];
  const keyLetters = cleanKey.split("").map((letter, idx) => ({ letter, idx }));
  // Stable sort by letter
  keyLetters.sort((a, b) => a.letter.localeCompare(b.letter) || a.idx - b.idx);
  return keyLetters.map(item => item.idx);
}

function columnarEncrypt(plaintext, key) {
  const cleanPlain = normalizeText(plaintext);
  const cleanKey = normalizeText(key);
  if (!cleanPlain || !cleanKey) return { ciphertext: "", steps: [] };

  const cols = cleanKey.length;
  const rows = Math.ceil(cleanPlain.length / cols);
  const totalCells = rows * cols;
  const paddedPlain = cleanPlain.padEnd(totalCells, "X");

  // Build matrix row-wise
  const matrix = [];
  for (let r = 0; r < rows; r++) {
    const row = [];
    for (let c = 0; c < cols; c++) {
      row.push(paddedPlain[r * cols + c]);
    }
    matrix.push(row);
  }

  const colOrder = getColumnOrder(cleanKey);
  const steps = [];

  // Step 0: Show key and column order
  steps.push({
    op: "key",
    desc: `Key: "${cleanKey}" — Column order: ${colOrder.map(i => cleanKey[i]).join(", ")}`,
    matrix: matrix.map(row => row.slice()),
    highlightCols: [],
    highlightRow: -1,
    partialOutput: "",
    outputLabel: "Ciphertext (partial)",
  });

  // Step 1: Fill matrix row-wise
  steps.push({
    op: "fill",
    desc: `Fill the matrix row-wise (${rows} rows × ${cols} columns). Padding with X if needed.`,
    matrix: matrix.map(row => row.slice()),
    highlightCols: [],
    highlightRow: -1,
    partialOutput: "",
    outputLabel: "Ciphertext (partial)",
  });

  // Now step through reading columns in sorted order
  let ciphertext = "";
  const readSteps = [];
  for (let i = 0; i < colOrder.length; i++) {
    const col = colOrder[i];
    const colChars = [];
    for (let r = 0; r < rows; r++) {
      colChars.push(matrix[r][col]);
    }
    ciphertext += colChars.join("");

    // Create a step for this column, highlighting the column and showing the new chunk
    readSteps.push({
      op: "readcol",
      desc: `Read column ${col + 1} (${cleanKey[col]}): "${colChars.join("")}" — added to ciphertext`,
      matrix: matrix.map(row => row.slice()),
      highlightCols: colOrder.slice(0, i + 1),
      highlightRow: -1,
      partialOutput: ciphertext,
      outputLabel: "Ciphertext (partial)",
      newChunk: colChars.join(""),
      startPos: ciphertext.length - colChars.length + 1,
      endPos: ciphertext.length,
    });
  }
  steps.push(...readSteps);

  // Final step
  steps.push({
    op: "final",
    desc: "Final ciphertext obtained.",
    matrix: matrix.map(row => row.slice()),
    highlightCols: colOrder,
    highlightRow: -1,
    partialOutput: ciphertext,
    outputLabel: "Ciphertext",
  });

  return { ciphertext, steps };
}

function columnarDecrypt(ciphertext, key) {
  const cleanCipher = normalizeText(ciphertext);
  const cleanKey = normalizeText(key);
  if (!cleanCipher || !cleanKey) return { plaintext: "", steps: [] };

  const cols = cleanKey.length;
  const rows = Math.ceil(cleanCipher.length / cols);
  const totalCells = rows * cols;
  const emptyCells = totalCells - cleanCipher.length;

  const colOrder = getColumnOrder(cleanKey);

  // Build empty matrix
  const matrix = Array.from({ length: rows }, () => Array(cols).fill(""));

  // Determine column lengths (some columns might have one less char if padding was added)
  const colLengths = Array(cols).fill(rows);
  for (let i = 0; i < emptyCells; i++) {
    const pos = colOrder.length - 1 - i;
    if (pos >= 0) colLengths[colOrder[pos]] = rows - 1;
  }

  const steps = [];

  // Step 0: Show key, column order, and column lengths
  steps.push({
    op: "key",
    desc: `Key: "${cleanKey}" — Column order: ${colOrder.map(i => cleanKey[i]).join(", ")}. Column lengths: ${colOrder.map(i => colLengths[i]).join(", ")}`,
    matrix: matrix.map(row => row.slice()),
    highlightCols: [],
    highlightRow: -1,
    partialOutput: "",
    outputLabel: "Plaintext (partial)",
  });

  // Step 1: Distribute ciphertext into columns
  let idx = 0;
  for (let i = 0; i < colOrder.length; i++) {
    const col = colOrder[i];
    for (let r = 0; r < colLengths[col]; r++) {
      matrix[r][col] = cleanCipher[idx];
      idx++;
    }
  }
  steps.push({
    op: "fill",
    desc: "Distribute ciphertext into columns according to column order.",
    matrix: matrix.map(row => row.slice()),
    highlightCols: [],
    highlightRow: -1,
    partialOutput: "",
    outputLabel: "Plaintext (partial)",
  });

  // Step through reading rows
  let plaintext = "";
  const readSteps = [];
  for (let r = 0; r < rows; r++) {
    const rowChars = matrix[r].filter(ch => ch !== "");
    plaintext += rowChars.join("");
    readSteps.push({
      op: "readrow",
      desc: `Read row ${r + 1}: "${rowChars.join("")}" — added to plaintext`,
      matrix: matrix.map(row => row.slice()),
      highlightCols: [],
      highlightRow: r,
      partialOutput: plaintext,
      outputLabel: "Plaintext (partial)",
    });
  }
  steps.push(...readSteps);

  // Final step
  steps.push({
    op: "final",
    desc: "Final plaintext obtained.",
    matrix: matrix.map(row => row.slice()),
    highlightCols: [],
    highlightRow: -1,
    partialOutput: plaintext,
    outputLabel: "Plaintext",
  });

  return { plaintext, steps };
}

/* ------------------------- Visual Matrix Component ------------------------- */

function ColumnarMatrix({ matrix, highlightCols = [], highlightRow = -1 }) {
  if (!matrix || matrix.length === 0) return null;
  const rows = matrix.length;
  const cols = matrix[0].length;

  return (
    <div className="table-responsive">
      <table className="table table-bordered text-center align-middle">
        <thead>
          <tr>
            <th className="bg-light">Row \ Col</th>
            {Array.from({ length: cols }, (_, c) => (
              <th
                key={c}
                className={`${highlightCols.includes(c) ? "table-warning" : "bg-light"}`}
              >
                Col {c + 1}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {matrix.map((row, r) => (
            <tr key={r} className={highlightRow === r ? "table-warning" : ""}>
              <td className="fw-bold bg-light">Row {r + 1}</td>
              {row.map((cell, c) => (
                <td
                  key={c}
                  className={`${cell ? "fw-bold" : ""} ${highlightCols.includes(c) ? "bg-warning" : ""}`}
                >
                  {cell || ""}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ------------------------- Main Component ------------------------- */

export default function ColumnarTranspositionPage() {
  const { user } = useAuth();
  const [completed, setCompleted] = useState(false);
  const [points, setPoints] = useState(0);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const [mode, setMode] = useState("encrypt");
  const [inputText, setInputText] = useState("ATTACKATDAWN");
  const [key, setKey] = useState("ZEBRAS");
  const [stepIndex, setStepIndex] = useState(0);
  const [lessonCompleted, setLessonCompleted] = useState(false);

  const result = useMemo(() => {
    if (mode === "encrypt") {
      return columnarEncrypt(inputText, key);
    } else {
      return columnarDecrypt(inputText, key);
    }
  }, [inputText, key, mode]);

  const steps = result.steps;
  const currentStep = steps[stepIndex] || steps[0];
  const outputText = currentStep?.partialOutput ?? "";
  const outputLabel = currentStep?.outputLabel ?? "Output";

  useEffect(() => {
    if (user) {
      getUserProgress(user.uid).then((prog) => {
        setCompleted(prog.completedAlgorithms.includes("columnar-transposition"));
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
    const result = await completeAlgorithm(user.uid, "columnar-transposition", 10);
    setSaving(false);
    if (result.success) {
      setCompleted(true);
      setPoints(prev => prev + 10);
      showToast("Columnar Transposition lesson completed. You earned 10 points.", "success");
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
    key: { icon: KeyRound, color: 'text-primary' },
    fill: { icon: Grid3X3, color: 'text-primary' },
    readcol: { icon: ListOrdered, color: 'text-success' },
    readrow: { icon: ListOrdered, color: 'text-success' },
    final: { icon: CheckCircle2, color: 'text-success' },
  };
  const OpIcon = operationMeta[currentStep?.op]?.icon || Info;
  const opColor = operationMeta[currentStep?.op]?.color || 'text-muted';

  return (
    <div className="columnar-page bg-light min-vh-100">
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
          <span className="floating-letter" style={{ top: "10%", left: "5%", animationDelay: "0s" }}>C</span>
          <span className="floating-letter" style={{ top: "20%", left: "90%", animationDelay: "0.5s" }}>T</span>
          <span className="floating-letter" style={{ top: "60%", left: "8%", animationDelay: "1s" }}>C</span>
        </div>
        <div className="container hero-content">
          <h1 className="hero-title">Columnar Transposition</h1>
          <p className="hero-subtitle fst-italic">
            Rearranges characters into columns based on a keyword.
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
            <h4 className="fw-bold mb-3"><Lock size={20} className="me-2" />Configure Columnar Transposition</h4>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label fw-bold">Input Text</label>
                <input
                  type="text"
                  className="form-control"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Enter text (letters only)"
                />
              </div>
              <div className="col-md-3">
                <label className="form-label fw-bold">Key (Keyword)</label>
                <input
                  type="text"
                  className="form-control"
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                  placeholder="Enter key (e.g., ZEBRAS)"
                />
              </div>
              <div className="col-md-3">
                <label className="form-label fw-bold">Mode</label>
                <div className="btn-group w-100" role="group">
                  <button
                    className={`btn ${mode === "encrypt" ? "btn-primary" : "btn-outline-primary"}`}
                    onClick={() => { setMode("encrypt"); resetLesson(); }}
                  >
                    Encrypt
                  </button>
                  <button
                    className={`btn ${mode === "decrypt" ? "btn-primary" : "btn-outline-primary"}`}
                    onClick={() => { setMode("decrypt"); resetLesson(); }}
                  >
                    Decrypt
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Visualization Steps */}
        <div className="card shadow-lg border-0 rounded-4 mb-4">
          <div className="card-body p-4 p-md-5">
            <h3 className="fw-bold mb-3">Columnar Transposition Visualization</h3>
            <p className="fst-italic fw-bold text-dark mb-4">
              Step through the process to see how characters are placed and read.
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

            <ColumnarMatrix
              matrix={currentStep?.matrix || []}
              highlightCols={currentStep?.highlightCols || []}
              highlightRow={currentStep?.highlightRow ?? -1}
            />

            <div className="alert alert-info text-center fw-bold mt-3">
              {outputLabel}: {outputText}
            </div>

            {/* Numbering sequence indicator for read steps */}
            {currentStep?.newChunk && (
              <div className="text-center mt-2">
                <span className="badge bg-primary">
                  Added characters: {currentStep.newChunk}
                </span>
                <span className="ms-2 text-muted">
                  Positions {currentStep.startPos}–{currentStep.endPos}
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
          </div>
        </div>

        {/* Prev/Next algorithm */}
        <div className="d-flex justify-content-between mt-5">
          <a href="/learn/vigenere" className="btn btn-outline-primary btn-lg rounded-pill px-4 fw-bold">
            <ArrowLeft size={18} /> Previous: Vigenère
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
        .table td, .table th {
          vertical-align: middle;
        }
        @media (max-width: 768px) {
          .hero-title { font-size: 3rem; }
          .hero-subtitle { font-size: 1.4rem; }
          .floating-letter { font-size: 2.5rem; }
        }
      `}</style>
    </div>
  );
}
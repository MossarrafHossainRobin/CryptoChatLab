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
  MoveDown,
  MoveRight,
} from "lucide-react";

/* ------------------------- Rail Fence Logic ------------------------- */

function generateZigzagPositions(length, rails) {
  if (rails <= 1 || length === 0) return [];
  const positions = Array.from({ length }, () => []);
  let row = 0;
  let dir = 1;
  for (let col = 0; col < length; col++) {
    positions[col] = row;
    row += dir;
    if (row === rails - 1 || row === 0) dir *= -1;
  }
  return positions;
}

function encryptRailFence(text, rails) {
  const chars = text.split(''); // includes spaces
  const L = chars.length;
  const positions = generateZigzagPositions(L, rails);
  
  // Build fence table (rows x columns)
  const fence = Array.from({ length: rails }, () => Array(L).fill(''));
  chars.forEach((ch, col) => {
    const r = positions[col];
    fence[r][col] = ch;
  });

  const steps = [];

  // Step 0: Count characters and show dimensions
  steps.push({
    op: "count",
    desc: `Count characters (including spaces) = ${L}. Table will have ${L} columns and ${rails} rows.`,
    table: fence.map(row => row.slice()),
    highlight: [],
    ciphertext: '',
  });

  // Step 1: Fill zigzag (show table)
  steps.push({
    op: "fill",
    desc: "Place characters in zigzag pattern across rails.",
    table: fence.map(row => row.slice()),
    highlight: [],
    ciphertext: '',
  });

  // Step 2: Read row-wise
  let encrypted = '';
  const readSteps = [];
  for (let r = 0; r < rails; r++) {
    const rowChars = fence[r].filter(ch => ch !== '');
    encrypted += rowChars.join('');
    // Create a snapshot after reading this row
    const tempTable = fence.map(row => row.slice());
    // Highlight the row being read
    const rowHighlight = [];
    for (let c = 0; c < L; c++) {
      if (fence[r][c] !== '') rowHighlight.push({ r, c });
    }
    steps.push({
      op: "readrow",
      desc: `Read rail ${r + 1}: "${rowChars.join('')}"`,
      table: tempTable,
      highlight: rowHighlight,
      ciphertext: encrypted,
    });
  }

  // Step 3: Final ciphertext
  steps.push({
    op: "final",
    desc: "Final ciphertext obtained by concatenating all rails.",
    table: fence.map(row => row.slice()),
    highlight: [],
    ciphertext: encrypted,
  });

  return { encrypted, steps };
}

function decryptRailFence(ciphertext, rails) {
  const chars = ciphertext.split('');
  const L = chars.length;
  const positions = generateZigzagPositions(L, rails);
  const railCounts = Array(rails).fill(0);
  positions.forEach(r => railCounts[r]++);
  
  const steps = [];

  // Step 0: Count and rail counts
  steps.push({
    op: "count",
    desc: `Ciphertext length = ${L}. Zigzag pattern determines rail sizes: ${railCounts.map((c, i) => `Rail ${i+1}=${c}`).join(', ')}.`,
    table: Array.from({ length: rails }, () => Array(L).fill('')),
    highlight: [],
    plaintext: '',
  });

  // Step 1: Fill rows with ciphertext segments
  const fence = Array.from({ length: rails }, () => Array(L).fill(''));
  let idx = 0;
  for (let r = 0; r < rails; r++) {
    for (let c = 0; c < L; c++) {
      if (positions[c] === r) {
        fence[r][c] = chars[idx];
        idx++;
      }
    }
  }
  steps.push({
    op: "fill",
    desc: "Distribute ciphertext characters into zigzag positions (row by row).",
    table: fence.map(row => row.slice()),
    highlight: [],
    plaintext: '',
  });

  // Step 2: Read zigzag to recover plaintext
  let plaintext = '';
  const readSteps = [];
  let row = 0;
  let dir = 1;
  for (let c = 0; c < L; c++) {
    const ch = fence[row][c];
    plaintext += ch;
    // highlight current cell
    const tempTable = fence.map(row => row.slice());
    const highlight = [{ r: row, c }];
    steps.push({
      op: "readzig",
      desc: `Read character from rail ${row + 1}, column ${c + 1}: '${ch}'`,
      table: tempTable,
      highlight: highlight,
      plaintext: plaintext,
    });
    row += dir;
    if (row === rails - 1 || row === 0) dir *= -1;
  }

  steps.push({
    op: "final",
    desc: "Final plaintext obtained by reading zigzag order.",
    table: fence.map(row => row.slice()),
    highlight: [],
    plaintext: plaintext,
  });

  return { plaintext, steps };
}

/* ------------------------- Visual Table Component ------------------------- */

function FenceTable({ table, highlight = [] }) {
  if (!table || table.length === 0) return null;
  const rows = table.length;
  const cols = table[0].length;
  const isHighlighted = (r, c) => highlight.some(h => h.r === r && h.c === c);
  
  return (
    <div className="table-responsive">
      <table className="table table-bordered text-center align-middle" style={{ minWidth: 'max-content' }}>
        <thead>
          <tr>
            <th className="bg-light">Rail</th>
            {Array.from({ length: cols }, (_, i) => (
              <th key={i} className="bg-light small">Col {i+1}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.map((row, r) => (
            <tr key={r}>
              <td className="fw-bold bg-light">Rail {r+1}</td>
              {row.map((cell, c) => (
                <td
                  key={c}
                  className={`${isHighlighted(r, c) ? 'bg-warning' : ''} ${cell ? 'bg-primary text-white fw-bold' : ''}`}
                  style={{ width: '35px', height: '35px' }}
                >
                  {cell || ''}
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

export default function RailFencePage() {
  const { user } = useAuth();
  const [completed, setCompleted] = useState(false);
  const [points, setPoints] = useState(0);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const [mode, setMode] = useState("encrypt");
  const [inputText, setInputText] = useState("HELLO WORLD");
  const [rails, setRails] = useState(3);
  const [stepIndex, setStepIndex] = useState(0);
  const [lessonCompleted, setLessonCompleted] = useState(false);

  const result = useMemo(() => {
    if (mode === "encrypt") {
      return encryptRailFence(inputText, rails);
    } else {
      return decryptRailFence(inputText, rails);
    }
  }, [inputText, rails, mode]);

  const steps = result.steps;
  const currentStep = steps[stepIndex] || steps[0];
  const finalOutput = mode === "encrypt" ? result.encrypted : result.plaintext;

  useEffect(() => {
    if (user) {
      getUserProgress(user.uid).then((prog) => {
        setCompleted(prog.completedAlgorithms.includes("rail-fence"));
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
    const result = await completeAlgorithm(user.uid, "rail-fence", 10);
    setSaving(false);
    if (result.success) {
      setCompleted(true);
      setPoints(prev => prev + 10);
      showToast("Rail Fence lesson completed. You earned 10 points.", "success");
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
    count: { icon: Info, color: 'text-secondary' },
    fill: { icon: Grid3X3, color: 'text-primary' },
    readrow: { icon: ListOrdered, color: 'text-success' },
    readzig: { icon: MoveDown, color: 'text-success' },
    final: { icon: CheckCircle2, color: 'text-success' },
  };
  const OpIcon = operationMeta[currentStep?.op]?.icon || Info;
  const opColor = operationMeta[currentStep?.op]?.color || 'text-muted';

  return (
    <div className="rail-fence-page bg-light min-vh-100">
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
          <span className="floating-letter" style={{ top: "10%", left: "5%", animationDelay: "0s" }}>R</span>
          <span className="floating-letter" style={{ top: "20%", left: "90%", animationDelay: "0.5s" }}>F</span>
          <span className="floating-letter" style={{ top: "60%", left: "8%", animationDelay: "1s" }}>C</span>
        </div>
        <div className="container hero-content">
          <h1 className="hero-title">Rail Fence Cipher</h1>
          <p className="hero-subtitle fst-italic">
            Transposition cipher that arranges characters in a zigzag pattern.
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
            <h4 className="fw-bold mb-3"><Lock size={20} className="me-2" />Configure Rail Fence Cipher</h4>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label fw-bold">Input Text (letters and spaces)</label>
                <input
                  type="text"
                  className="form-control"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Enter text"
                />
              </div>
              <div className="col-md-3">
                <label className="form-label fw-bold">Number of Rails</label>
                <select
                  className="form-select"
                  value={rails}
                  onChange={(e) => setRails(parseInt(e.target.value))}
                >
                  <option value={2}>2</option>
                  <option value={3}>3</option>
                  <option value={4}>4</option>
                  <option value={5}>5</option>
                </select>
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
            <h3 className="fw-bold mb-3">Rail Fence Visualization</h3>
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

            <FenceTable table={currentStep?.table || []} highlight={currentStep?.highlight || []} />

            <div className="alert alert-info text-center fw-bold mt-3">
              {mode === "encrypt" ? "Ciphertext" : "Plaintext"} : {finalOutput}
            </div>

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
          <a href="/learn/des" className="btn btn-outline-primary btn-lg rounded-pill px-4 fw-bold">
            <ArrowLeft size={18} /> Previous: DES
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
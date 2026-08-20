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

/* ------------------------- Vigenère Cipher Logic ------------------------- */

function normalizeText(text) {
  return text.toUpperCase().replace(/[^A-Z]/g, "");
}

function vigenereEncrypt(plaintext, key) {
  const cleanPlain = normalizeText(plaintext);
  const cleanKey = normalizeText(key);
  if (!cleanPlain || !cleanKey) return { ciphertext: "", steps: [] };

  const keyRepeated = cleanKey
    .repeat(Math.ceil(cleanPlain.length / cleanKey.length))
    .slice(0, cleanPlain.length);

  const steps = [];
  let ciphertext = "";

  // Step 1: Display cleaned plaintext and key
  steps.push({
    op: "init",
    desc: `Cleaned plaintext: "${cleanPlain}" — Key repeated: "${keyRepeated}"`,
    plainChars: cleanPlain.split(""),
    keyChars: keyRepeated.split(""),
    results: [],
    ciphertext: "",
  });

  // Step 2: Encryption process for each character
  const plainChars = cleanPlain.split("");
  const keyChars = keyRepeated.split("");
  const results = [];

  for (let i = 0; i < plainChars.length; i++) {
    const p = plainChars[i];
    const k = keyChars[i];
    const pVal = p.charCodeAt(0) - 65;
    const kVal = k.charCodeAt(0) - 65;
    const cVal = (pVal + kVal) % 26;
    const c = String.fromCharCode(cVal + 65);
    ciphertext += c;
    results.push({
      index: i,
      plain: p,
      key: k,
      plainVal: pVal,
      keyVal: kVal,
      cipher: c,
      cipherVal: cVal,
    });

    // Create a snapshot after each character
    steps.push({
      op: "encrypt",
      desc: `Encrypt character ${i + 1}: '${p}' + '${k}' = '${c}'`,
      plainChars: plainChars.slice(),
      keyChars: keyChars.slice(),
      results: results.map(r => ({ ...r })),
      currentIndex: i,
      ciphertext: ciphertext,
    });
  }

  // Final step
  steps.push({
    op: "final",
    desc: "Final ciphertext obtained.",
    plainChars: plainChars,
    keyChars: keyChars,
    results: results,
    ciphertext: ciphertext,
  });

  return { ciphertext, steps };
}

function vigenereDecrypt(ciphertext, key) {
  const cleanCipher = normalizeText(ciphertext);
  const cleanKey = normalizeText(key);
  if (!cleanCipher || !cleanKey) return { plaintext: "", steps: [] };

  const keyRepeated = cleanKey
    .repeat(Math.ceil(cleanCipher.length / cleanKey.length))
    .slice(0, cleanCipher.length);

  const steps = [];
  let plaintext = "";

  const cipherChars = cleanCipher.split("");
  const keyChars = keyRepeated.split("");
  const results = [];

  for (let i = 0; i < cipherChars.length; i++) {
    const c = cipherChars[i];
    const k = keyChars[i];
    const cVal = c.charCodeAt(0) - 65;
    const kVal = k.charCodeAt(0) - 65;
    const pVal = (cVal - kVal + 26) % 26;
    const p = String.fromCharCode(pVal + 65);
    plaintext += p;
    results.push({
      index: i,
      cipher: c,
      key: k,
      cipherVal: cVal,
      keyVal: kVal,
      plain: p,
      plainVal: pVal,
    });

    steps.push({
      op: "decrypt",
      desc: `Decrypt character ${i + 1}: '${c}' - '${k}' = '${p}'`,
      cipherChars: cipherChars.slice(),
      keyChars: keyChars.slice(),
      results: results.map(r => ({ ...r })),
      currentIndex: i,
      plaintext: plaintext,
    });
  }

  steps.push({
    op: "final",
    desc: "Final plaintext obtained.",
    cipherChars: cipherChars,
    keyChars: keyChars,
    results: results,
    plaintext: plaintext,
  });

  return { plaintext, steps };
}

/* ------------------------- Visual Table Component ------------------------- */

function VigenereTable({ steps, currentStepIndex, mode }) {
  if (!steps || steps.length === 0 || !currentStepIndex) return null;
  const current = steps[currentStepIndex];
  if (!current) return null;

  // For encryption: use plainChars, keyChars, results (which includes cipher)
  // For decryption: use cipherChars, keyChars, results (which includes plain)
  const isEncrypt = mode === "encrypt";
  const length = isEncrypt
    ? current.plainChars?.length || 0
    : current.cipherChars?.length || 0;
  if (length === 0) return null;

  const tableRows = [];
  for (let i = 0; i < length; i++) {
    const result = current.results?.find(r => r.index === i);
    if (isEncrypt) {
      tableRows.push({
        index: i,
        char1: current.plainChars[i],
        char2: current.keyChars[i],
        result: result?.cipher || "",
        isCurrent: i === current.currentIndex,
      });
    } else {
      tableRows.push({
        index: i,
        char1: current.cipherChars[i],
        char2: current.keyChars[i],
        result: result?.plain || "",
        isCurrent: i === current.currentIndex,
      });
    }
  }

  return (
    <div className="table-responsive mt-3">
      <table className="table table-bordered text-center align-middle">
        <thead>
          <tr>
            <th>Position</th>
            <th>{isEncrypt ? "Plaintext" : "Ciphertext"}</th>
            <th>Key</th>
            <th>{isEncrypt ? "Cipher" : "Plain"}</th>
          </tr>
        </thead>
        <tbody>
          {tableRows.map((row) => (
            <tr key={row.index} className={row.isCurrent ? "table-warning" : ""}>
              <td className="fw-bold">{row.index + 1}</td>
              <td className="fw-bold">{row.char1}</td>
              <td className="fw-bold text-primary">{row.char2}</td>
              <td className="fw-bold text-success">{row.result}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ------------------------- Main Component ------------------------- */

export default function VigenerePage() {
  const { user } = useAuth();
  const [completed, setCompleted] = useState(false);
  const [points, setPoints] = useState(0);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const [mode, setMode] = useState("encrypt");
  const [plaintext, setPlaintext] = useState("ATTACK AT DAWN");
  const [key, setKey] = useState("LEMON");
  const [stepIndex, setStepIndex] = useState(0);
  const [lessonCompleted, setLessonCompleted] = useState(false);

  const result = useMemo(() => {
    if (mode === "encrypt") {
      return vigenereEncrypt(plaintext, key);
    } else {
      return vigenereDecrypt(plaintext, key);
    }
  }, [plaintext, key, mode]);

  const steps = result.steps;
  const currentStep = steps[stepIndex] || steps[0];
  const outputText = mode === "encrypt" ? result.ciphertext : result.plaintext;

  useEffect(() => {
    if (user) {
      getUserProgress(user.uid).then((prog) => {
        setCompleted(prog.completedAlgorithms.includes("vigenere"));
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
    const result = await completeAlgorithm(user.uid, "vigenere", 10);
    setSaving(false);
    if (result.success) {
      setCompleted(true);
      setPoints(prev => prev + 10);
      showToast("Vigenère lesson completed. You earned 10 points.", "success");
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
    encrypt: { icon: Lock, color: 'text-primary' },
    decrypt: { icon: KeyRound, color: 'text-primary' },
    final: { icon: CheckCircle2, color: 'text-success' },
  };
  const OpIcon = operationMeta[currentStep?.op]?.icon || Info;
  const opColor = operationMeta[currentStep?.op]?.color || 'text-muted';

  return (
    <div className="vigenere-page bg-light min-vh-100">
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
          <span className="floating-letter" style={{ top: "10%", left: "5%", animationDelay: "0s" }}>V</span>
          <span className="floating-letter" style={{ top: "20%", left: "90%", animationDelay: "0.5s" }}>C</span>
          <span className="floating-letter" style={{ top: "60%", left: "8%", animationDelay: "1s" }}>V</span>
        </div>
        <div className="container hero-content">
          <h1 className="hero-title">Vigenère Cipher</h1>
          <p className="hero-subtitle fst-italic">
            Polyalphabetic substitution using a keyword.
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
            <h4 className="fw-bold mb-3"><Lock size={20} className="me-2" />Configure Vigenère Cipher</h4>
            <div className="row g-3">
              <div className="col-md-5">
                <label className="form-label fw-bold">{mode === "encrypt" ? "Plaintext" : "Ciphertext"}</label>
                <input
                  type="text"
                  className="form-control"
                  value={plaintext}
                  onChange={(e) => setPlaintext(e.target.value)}
                  placeholder="Enter text (letters only)"
                />
              </div>
              <div className="col-md-4">
                <label className="form-label fw-bold">Key (Keyword)</label>
                <input
                  type="text"
                  className="form-control"
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                  placeholder="Enter key (e.g., LEMON)"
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
            <h3 className="fw-bold mb-3">Vigenère Visualization</h3>
            <p className="fst-italic fw-bold text-dark mb-4">
              Step through the process to see character-by-character encryption/decryption.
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

            <VigenereTable steps={steps} currentStepIndex={stepIndex} mode={mode} />

            <div className="alert alert-info text-center fw-bold mt-3">
              {mode === "encrypt" ? "Ciphertext" : "Plaintext"} : {outputText}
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
          <a href="/learn/rail-fence" className="btn btn-outline-primary btn-lg rounded-pill px-4 fw-bold">
            <ArrowLeft size={18} /> Previous: Rail Fence
          </a>
          {completed ? (
            <a href="/learn/columnar" className="btn btn-primary btn-lg rounded-pill px-5 fw-bold">
              Next: Columnar <ArrowRight size={18} />
            </a>
          ) : (
            <button className="btn btn-secondary btn-lg rounded-pill px-5 fw-bold" disabled>
              Next: Columnar <ArrowRight size={18} />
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
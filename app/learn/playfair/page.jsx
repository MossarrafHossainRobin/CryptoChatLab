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
  ListOrdered,
  RectangleHorizontal,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";

const TOTAL_STEPS = 4;
const KEYWORD_EXAMPLES = ["MONARCHY", "SIMPLE", "SECURITY", "KEYWORD"];
const MESSAGE_EXAMPLES = ["INSTRUMENTS", "HELLO", "BALLOON", "CRYPTOGRAPHY"];

const STEP_INFORMATION = [
  { number: 1, title: "Create Matrix", shortTitle: "Matrix", description: "Build the 5×5 Playfair key matrix.", icon: Grid3X3 },
  { number: 2, title: "Create Letter Pairs", shortTitle: "Pairs", description: "Prepare the message and divide it into pairs.", icon: ListOrdered },
  { number: 3, title: "Apply Playfair Rules", shortTitle: "Rules", description: "Identify same row, same column or rectangle.", icon: RectangleHorizontal },
  { number: 4, title: "Generate Final Result", shortTitle: "Result", description: "Combine every transformed pair.", icon: ShieldCheck },
];

// ---------- Playfair Logic ----------
function normalizeLetters(text) {
  return String(text || "").toUpperCase().replace(/[^A-Z]/g, "").replace(/J/g, "I");
}

function createPlayfairMatrix(keyword) {
  const alphabet = "ABCDEFGHIKLMNOPQRSTUVWXYZ";
  const key = normalizeLetters(keyword);
  const combined = (key + alphabet).split("");
  const unique = [...new Set(combined)];
  const matrix = [];
  for (let i = 0; i < 5; i++) {
    matrix.push(unique.slice(i * 5, (i + 1) * 5));
  }
  return matrix;
}

function createPositionMap(matrix) {
  const map = {};
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      map[matrix[r][c]] = { row: r, col: c };
    }
  }
  return map;
}

function preparePlaintextPairs(text) {
  let clean = normalizeLetters(text);
  if (clean.length % 2 !== 0) clean += "Z";
  const pairs = [];
  let i = 0;
  while (i < clean.length) {
    let first = clean[i];
    let second = clean[i + 1];
    if (first === second) {
      clean = clean.slice(0, i + 1) + "X" + clean.slice(i + 1);
      second = "X";
      i--;
    }
    pairs.push([first, second]);
    i += 2;
  }
  return pairs;
}

function prepareCiphertextPairs(text) {
  let clean = normalizeLetters(text);
  if (clean.length % 2 !== 0) clean += "Z";
  const pairs = [];
  for (let i = 0; i < clean.length; i += 2) {
    pairs.push([clean[i], clean[i + 1]]);
  }
  return pairs;
}

function transformPair({ pair, matrix, positions, mode }) {
  const [a, b] = pair;
  const posA = positions[a];
  const posB = positions[b];
  if (!posA || !posB) return { input: pair, output: pair.join("") };
  let outA, outB;
  if (posA.row === posB.row) {
    const shift = mode === "encrypt" ? 1 : -1;
    outA = matrix[posA.row][(posA.col + shift + 5) % 5];
    outB = matrix[posB.row][(posB.col + shift + 5) % 5];
  } else if (posA.col === posB.col) {
    const shift = mode === "encrypt" ? 1 : -1;
    outA = matrix[(posA.row + shift + 5) % 5][posA.col];
    outB = matrix[(posB.row + shift + 5) % 5][posB.col];
  } else {
    outA = matrix[posA.row][posB.col];
    outB = matrix[posB.row][posA.col];
  }
  return { input: pair, output: outA + outB };
}

function removeProbableFillers(text) {
  return text.replace(/[XZ]/g, "");
}

// ---------- Enhanced Matrix Component with Rule Colors & Legend ----------
function MatrixDisplay({ matrix, highlight = [], rectangle = null, ruleType = "" }) {
  const getCellClass = (r, c) => {
    const cellValue = matrix[r][c];
    let classes = "col d-flex align-items-center justify-content-center border p-0 position-relative";

    // Highlight key letters (Step 1)
    if (highlight.includes(cellValue) && !rectangle) {
      classes += " bg-primary bg-opacity-25";
    }

    if (rectangle) {
      const { row1, col1, row2, col2 } = rectangle;
      const isCorner =
        (r === row1 && c === col1) ||
        (r === row2 && c === col2) ||
        (r === row1 && c === col2) ||
        (r === row2 && c === col1);
      const isSameRow = r === row1 || r === row2;
      const isSameCol = c === col1 || c === col2;

      if (isCorner) {
        classes += " bg-warning"; // Rectangle corners
      } else if (isSameRow && isSameCol) {
        classes += " bg-purple"; // Intersection (custom class)
      } else if (isSameRow) {
        classes += " bg-danger bg-opacity-25"; // Row highlight
      } else if (isSameCol) {
        classes += " bg-success bg-opacity-25"; // Column highlight
      }
    }

    return classes;
  };

  return (
    <div className="matrix-container shadow-lg rounded-4 overflow-hidden border border-2 border-primary" style={{ maxWidth: "420px" }}>
      {matrix.map((row, rIdx) => (
        <div key={rIdx} className="row g-0 border-bottom" style={{ height: "70px" }}>
          {row.map((cell, cIdx) => (
            <div
              key={cIdx}
              className={getCellClass(rIdx, cIdx)}
              style={{ minWidth: "20%", height: "70px", transition: "all 0.3s ease" }}
              title={`Row ${rIdx + 1}, Col ${cIdx + 1}`}
            >
              <span className="fs-4 fw-bold text-black">{cell}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

// Legend component to explain colors
function RuleLegend() {
  return (
    <div className="d-flex flex-wrap gap-3 justify-content-center mt-3">
      <span className="d-flex align-items-center gap-2 fw-bold">
        <span className="legend-box bg-danger bg-opacity-25"></span> Same Row
      </span>
      <span className="d-flex align-items-center gap-2 fw-bold">
        <span className="legend-box bg-success bg-opacity-25"></span> Same Column
      </span>
      <span className="d-flex align-items-center gap-2 fw-bold">
        <span className="legend-box bg-warning"></span> Rectangle Corner
      </span>
      <span className="d-flex align-items-center gap-2 fw-bold">
        <span className="legend-box bg-purple"></span> Intersection
      </span>
    </div>
  );
}

// ---------- Main Component ----------
export default function PlayfairPage() {
  const { user } = useAuth();
  const [completed, setCompleted] = useState(false);
  const [points, setPoints] = useState(0);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const [mode, setMode] = useState("encrypt");
  const [keyword, setKeyword] = useState("");
  const [message, setMessage] = useState("");
  const [lessonStarted, setLessonStarted] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [completedStep, setCompletedStep] = useState(0);
  const [validationError, setValidationError] = useState("");
  const [selectedPairIndex, setSelectedPairIndex] = useState(0);

  useEffect(() => {
    if (user) {
      getUserProgress(user.uid).then((prog) => {
        setCompleted(prog.completedAlgorithms.includes("playfair"));
        setPoints(prog.points);
      });
    }
  }, [user]);

  const matrix = useMemo(() => createPlayfairMatrix(keyword), [keyword]);
  const positions = useMemo(() => createPositionMap(matrix), [matrix]);

  const pairs = useMemo(
    () => (mode === "decrypt" ? prepareCiphertextPairs(message) : preparePlaintextPairs(message)),
    [mode, message]
  );

  const transformedPairs = useMemo(
    () => pairs.map((pair) => transformPair({ pair, matrix, positions, mode })),
    [pairs, matrix, positions, mode]
  );

  const finalOutput = useMemo(
    () => transformedPairs.map((pair) => pair.output).join(""),
    [transformedPairs]
  );

  const probablePlaintext = useMemo(
    () => (mode === "decrypt" ? removeProbableFillers(finalOutput) : ""),
    [mode, finalOutput]
  );

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleComplete = async () => {
    if (!user || completed || saving) return;
    setSaving(true);
    const result = await completeAlgorithm(user.uid, "playfair", 10);
    setSaving(false);
    if (result.success) {
      setCompleted(true);
      setPoints((prev) => prev + 10);
      showToast("🎉 Great job! You earned 10 points.", "success");
    } else {
      showToast(result.message || "Could not save progress.", "error");
    }
  };

  const startLesson = (e) => {
    e.preventDefault();
    const normalizedKeyword = normalizeLetters(keyword);
    const normalizedMessage = normalizeLetters(message);
    if (!normalizedKeyword) {
      setValidationError("Please enter a valid keyword.");
      return;
    }
    if (!normalizedMessage) {
      setValidationError(mode === "encrypt" ? "Please enter plaintext." : "Please enter ciphertext.");
      return;
    }
    setValidationError("");
    setLessonStarted(true);
    setCurrentStep(1);
    setCompletedStep(0);
    setSelectedPairIndex(0);
  };

  const continueLesson = () => {
    if (currentStep >= TOTAL_STEPS) {
      setCompletedStep(TOTAL_STEPS);
      return;
    }
    setCompletedStep((prev) => Math.max(prev, currentStep));
    setCurrentStep((prev) => Math.min(prev + 1, TOTAL_STEPS));
    setSelectedPairIndex(0);
  };

  const previousStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
    setSelectedPairIndex(0);
  };

  const finishLesson = () => {
    setCompletedStep(TOTAL_STEPS);
  };

  const editQuestion = () => {
    setLessonStarted(false);
    setCurrentStep(1);
    setCompletedStep(0);
    setSelectedPairIndex(0);
  };

  const resetLesson = () => {
    setMode("encrypt");
    setKeyword("");
    setMessage("");
    setLessonStarted(false);
    setCurrentStep(1);
    setCompletedStep(0);
    setValidationError("");
    setSelectedPairIndex(0);
  };

  const renderStepContent = () => {
    if (!lessonStarted) return null;

    if (currentStep === 1) {
      const keyLetters = normalizeLetters(keyword).split("");
      return (
        <div>
          <h3 className="fw-bold mb-3">5×5 Playfair Matrix</h3>
          <p className="fst-italic fw-bold text-dark mb-3">
            Key letters are highlighted. The remaining alphabet fills the table (J omitted).
          </p>
          <MatrixDisplay matrix={matrix} highlight={keyLetters} />
        </div>
      );
    }

    if (currentStep === 2) {
      return (
        <div>
          <h3 className="fw-bold mb-3">Letter Pairs</h3>
          <p className="fst-italic fw-bold text-dark mb-3">
            Message is split into pairs. Duplicate letters get X inserted, odd length gets Z appended.
          </p>
          <div className="d-flex flex-wrap gap-2">
            {pairs.map((pair, idx) => (
              <div key={idx} className="border rounded-3 p-2 bg-light">
                <span className="fw-bold fs-5">{pair[0]}{pair[1]}</span>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (currentStep === 3) {
      const selectedPair = transformedPairs[selectedPairIndex];
      const posA = positions[selectedPair?.input[0]];
      const posB = positions[selectedPair?.input[1]];
      let rectangle = null;
      let ruleDescription = "";
      let ruleType = "";

      if (posA && posB) {
        if (posA.row === posB.row) {
          ruleDescription = "Same Row: shift right (encrypt) / left (decrypt)";
          ruleType = "row";
        } else if (posA.col === posB.col) {
          ruleDescription = "Same Column: shift down (encrypt) / up (decrypt)";
          ruleType = "column";
        } else {
          rectangle = { row1: posA.row, col1: posA.col, row2: posB.row, col2: posB.col };
          ruleDescription = "Rectangle: swap columns (opposite corners)";
          ruleType = "rectangle";
        }
      }

      return (
        <div>
          <h3 className="fw-bold mb-3">Apply Playfair Rules</h3>
          <p className="fst-italic fw-bold text-dark mb-3">
            Select a pair to see the rule applied in the matrix.
          </p>
          <div className="row">
            <div className="col-md-5 mb-3">
              <div className="d-flex flex-column gap-2">
                {transformedPairs.map((pair, idx) => (
                  <button
                    key={idx}
                    className={`btn ${idx === selectedPairIndex ? "btn-primary" : "btn-light"} rounded-pill px-3 py-2 fw-bold`}
                    onClick={() => setSelectedPairIndex(idx)}
                  >
                    {pair.input[0]}{pair.input[1]} → {pair.output}
                  </button>
                ))}
              </div>
            </div>
            <div className="col-md-7">
              <MatrixDisplay
                matrix={matrix}
                highlight={[selectedPair?.input[0], selectedPair?.input[1]]}
                rectangle={rectangle}
                ruleType={ruleType}
              />
              <RuleLegend />
              <div className="alert alert-info mt-3 mb-0 fw-bold text-dark">
                {ruleDescription}
              </div>
            </div>
          </div>
        </div>
      );
    }

    // Step 4
    return (
      <div>
        <h3 className="fw-bold mb-3">Final Result</h3>
        <div className="alert alert-success">
          <strong>{mode === "encrypt" ? "Ciphertext:" : "Plaintext:"}</strong>{" "}
          <span className="font-monospace fw-bold">{finalOutput}</span>
          {mode === "decrypt" && probablePlaintext && (
            <div className="mt-2"><em>Probable plaintext (fillers removed):</em> {probablePlaintext}</div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="playfair-page">
      {toast && (
        <div className="toast-notification" style={{ position: "fixed", top: 20, right: 20, zIndex: 9999 }}>
          <div className={`alert alert-${toast.type === "success" ? "success" : "danger"} shadow-lg`}>
            {toast.message}
          </div>
        </div>
      )}

      {/* Animated Hero Banner */}
      <section className="hero-banner">
        <div className="hero-bg-pattern"></div>
        <div className="floating-letters">
          <span className="floating-letter" style={{ top: "10%", left: "5%", animationDelay: "0s" }}>P</span>
          <span className="floating-letter" style={{ top: "20%", left: "90%", animationDelay: "0.5s" }}>L</span>
          <span className="floating-letter" style={{ top: "60%", left: "8%", animationDelay: "1s" }}>A</span>
          <span className="floating-letter" style={{ top: "70%", left: "85%", animationDelay: "1.5s" }}>Y</span>
          <span className="floating-letter" style={{ top: "40%", left: "15%", animationDelay: "2s" }}>F</span>
          <span className="floating-letter" style={{ top: "80%", left: "20%", animationDelay: "2.5s" }}>A</span>
          <span className="floating-letter" style={{ top: "30%", left: "50%", animationDelay: "3s" }}>I</span>
          <span className="floating-letter" style={{ top: "75%", left: "60%", animationDelay: "3.5s" }}>R</span>
        </div>
        <div className="container hero-content">
          <h1 className="hero-title">Playfair Cipher</h1>
          <p className="hero-subtitle fst-italic">
            "The first practical digraph substitution cipher."
          </p>
          {completed && (
            <span className="badge bg-success fs-6">
              <i className="bi bi-star-fill me-1"></i> Completed
            </span>
          )}
        </div>
        <div className="scroll-indicator">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </section>

      {/* Main Content */}
      <div className="container py-5">
        <div className="card shadow-sm border-0 rounded-4">
          <div className="card-body p-4">
            {/* Mode Toggle */}
            <div className="d-flex justify-content-center gap-3 mb-4">
              <button
                className={`btn ${mode === "encrypt" ? "btn-primary" : "btn-outline-primary"} rounded-pill px-4`}
                onClick={() => { setMode("encrypt"); setLessonStarted(false); setMessage(""); }}
              >
                Encrypt
              </button>
              <button
                className={`btn ${mode === "decrypt" ? "btn-primary" : "btn-outline-primary"} rounded-pill px-4`}
                onClick={() => { setMode("decrypt"); setLessonStarted(false); setMessage(""); }}
              >
                Decrypt
              </button>
            </div>

            {!lessonStarted ? (
              <form onSubmit={startLesson} className="row g-3">
                <div className="col-md-5">
                  <label className="form-label fw-bold">Keyword</label>
                  <input
                    className="form-control"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    placeholder="Enter keyword (e.g., MONARCHY)"
                  />
                  <div className="mt-2 d-flex flex-wrap gap-2">
                    {KEYWORD_EXAMPLES.map((ex) => (
                      <button key={ex} type="button" className="btn btn-sm btn-light fw-bold" onClick={() => setKeyword(ex)}>{ex}</button>
                    ))}
                  </div>
                </div>
                <div className="col-md-5">
                  <label className="form-label fw-bold">{mode === "encrypt" ? "Plaintext" : "Ciphertext"}</label>
                  <input
                    className="form-control"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={mode === "encrypt" ? "Enter plaintext (e.g., INSTRUMENTS)" : "Enter ciphertext"}
                  />
                  {mode === "encrypt" && (
                    <div className="mt-2 d-flex flex-wrap gap-2">
                      {MESSAGE_EXAMPLES.map((ex) => (
                        <button key={ex} type="button" className="btn btn-sm btn-light fw-bold" onClick={() => setMessage(ex)}>{ex}</button>
                      ))}
                    </div>
                  )}
                </div>
                <div className="col-md-2 d-flex align-items-end gap-2">
                  <button type="submit" className="btn btn-primary w-100 fw-bold">Start</button>
                  <button type="button" className="btn btn-light fw-bold" onClick={resetLesson}><RotateCcw size={18} /></button>
                </div>
                {validationError && <div className="col-12 text-danger fw-bold">{validationError}</div>}
              </form>
            ) : (
              <div>
                {/* Progress Steps */}
                <div className="d-flex justify-content-between mb-4">
                  {STEP_INFORMATION.map((step) => {
                    const completed = step.number <= completedStep;
                    const active = step.number === currentStep;
                    const accessible = step.number === 1 || step.number <= completedStep + 1;
                    return (
                      <button
                        key={step.number}
                        disabled={!accessible}
                        onClick={() => { setCurrentStep(step.number); setSelectedPairIndex(0); }}
                        className={`btn ${active ? "btn-primary" : completed ? "btn-success" : "btn-light"} rounded-pill px-3 py-2 fw-bold`}
                      >
                        {completed ? <Check size={16} /> : <step.icon size={16} />}
                        <span className="ms-2 d-none d-sm-inline">{step.shortTitle}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Step Content with animation */}
                <div className="border rounded-4 p-4 bg-light step-content">
                  {renderStepContent()}
                </div>

                {/* Navigation Buttons */}
                <div className="d-flex justify-content-between mt-4">
                  <button
                    className="btn btn-outline-primary fw-bold"
                    onClick={previousStep}
                    disabled={currentStep === 1}
                  >
                    <ArrowLeft size={18} /> Previous
                  </button>
                  {currentStep < TOTAL_STEPS ? (
                    <button className="btn btn-primary fw-bold" onClick={continueLesson}>
                      Continue <ArrowRight size={18} />
                    </button>
                  ) : completedStep === TOTAL_STEPS ? (
                    <span className="badge bg-success fs-6"><CheckCircle2 size={18} /> Lesson Completed</span>
                  ) : (
                    <button className="btn btn-success fw-bold" onClick={finishLesson}>
                      <CheckCircle2 size={18} /> Complete Lesson
                    </button>
                  )}
                </div>

                {/* Completion button appears only after lesson is fully completed */}
                {completedStep === TOTAL_STEPS && (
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

                {/* Edit Question */}
                <div className="text-center mt-2">
                  <button className="btn btn-link fw-bold" onClick={editQuestion}>Edit Question</button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Navigation (Prev/Next Algorithm) */}
        <div className="d-flex justify-content-between mt-5">
          <a href="/learn/caesar" className="btn btn-outline-primary btn-lg rounded-pill px-4 fw-bold">
            <ArrowLeft size={18} /> Previous: Caesar
          </a>
          {completed ? (
            <a href="/learn/autokey" className="btn btn-primary btn-lg rounded-pill px-5 fw-bold">
              Next: Autokey <ArrowRight size={18} />
            </a>
          ) : (
            <button className="btn btn-secondary btn-lg rounded-pill px-5 fw-bold" disabled>
              Next: Autokey <ArrowRight size={18} />
            </button>
          )}
        </div>
      </div>

      {/* CSS */}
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
        .step-content { animation: fadeIn 0.5s ease; }
        @keyframes fadeIn { from { opacity:0; transform: translateY(10px); } to { opacity:1; transform: translateY(0); } }
        .toast-notification { animation: slideIn 0.3s ease-out; }
        @keyframes slideIn { from { transform: translateX(100%); opacity:0; } to { transform: translateX(0); opacity:1; } }

        /* Matrix styles */
        .matrix-container {
          max-width: 420px;
          margin: 0 auto;
          transition: transform 0.3s ease;
        }
        .matrix-container:hover {
          transform: scale(1.02);
        }
        .matrix-container .row {
          margin: 0;
        }
        .matrix-container .col {
          padding: 0;
          min-width: 20%;
          height: 70px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s ease;
          cursor: default;
        }
        .matrix-container .col:hover {
          transform: scale(1.1);
          z-index: 2;
          box-shadow: 0 0 15px rgba(0,0,0,0.2);
          border-radius: 4px;
        }
        .matrix-container .col:active {
          transform: scale(0.95);
        }
        .bg-purple {
          background-color: #c084fc !important;
        }
        .legend-box {
          display: inline-block;
          width: 20px;
          height: 20px;
          border-radius: 4px;
          border: 1px solid #dee2e6;
        }

        @media (max-width: 768px) {
          .hero-title { font-size: 3rem; }
          .hero-subtitle { font-size: 1.4rem; }
          .floating-letter { font-size: 2.5rem; }
          .matrix-container .col {
            height: 50px;
          }
          .fs-4 {
            font-size: 1rem !important;
          }
        }
      `}</style>
    </div>
  );
}
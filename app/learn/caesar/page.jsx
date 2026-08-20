"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { getUserProgress, completeAlgorithm } from "@/lib/firebase";

export default function CaesarPage() {
  // ---------- Auth & Progress State ----------
  const { user } = useAuth();
  const [completed, setCompleted] = useState(false);
  const [points, setPoints] = useState(0);
  const [saving, setSaving] = useState(false);

  // ---------- Cipher State ----------
  const [mode, setMode] = useState("encrypt");
  const [plaintext, setPlaintext] = useState("");
  const [shift, setShift] = useState(3);
  const [ciphertext, setCiphertext] = useState("");

  // ---------- Animation State ----------
  const [exampleText, setExampleText] = useState("HELLO");
  const [exampleResult, setExampleResult] = useState("");
  const [animateExample, setAnimateExample] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  // ---------- Toast Notification State ----------
  const [toast, setToast] = useState(null);

  // ---------- Load Progress ----------
  useEffect(() => {
    if (user) {
      getUserProgress(user.uid).then((prog) => {
        setCompleted(prog.completedAlgorithms.includes("caesar"));
        setPoints(prog.points);
      });
    }
  }, [user]);

  // ---------- Caesar Cipher Logic ----------
  const caesarEncrypt = (text, shift) => {
    return text.replace(/[a-zA-Z]/g, (char) => {
      const base = char.charCodeAt(0) < 97 ? 65 : 97;
      return String.fromCharCode(((char.charCodeAt(0) - base + shift) % 26 + 26) % 26 + base);
    });
  };

  const caesarDecrypt = (text, shift) => {
    return text.replace(/[a-zA-Z]/g, (char) => {
      const base = char.charCodeAt(0) < 97 ? 65 : 97;
      return String.fromCharCode(((char.charCodeAt(0) - base - shift) % 26 + 26) % 26 + base);
    });
  };

  // ---------- Live Result Update ----------
  useEffect(() => {
    if (!plaintext) {
      setCiphertext("");
      return;
    }
    if (mode === "encrypt") {
      setCiphertext(caesarEncrypt(plaintext, shift));
    } else {
      setCiphertext(caesarDecrypt(plaintext, shift));
    }
  }, [plaintext, shift, mode]);

  // ---------- Example Animation ----------
  const runExampleAnimation = () => {
    setAnimateExample(false);
    setCurrentStep(0);
    setTimeout(() => {
      setExampleResult(caesarEncrypt(exampleText, 3)); // fixed shift 3 for demo
      setAnimateExample(true);
    }, 100);
  };

  // ---------- Completion Handler ----------
  const handleComplete = async () => {
    if (!user || completed || saving) return;
    setSaving(true);
    const result = await completeAlgorithm(user.uid, "caesar", 10);
    setSaving(false);
    if (result.success) {
      setCompleted(true);
      setPoints(prev => prev + 10);
      showToast("🎉 Great job! You earned 10 points.", "success");
    } else {
      showToast(result.message || "Could not save progress.", "error");
    }
  };

  // ---------- Toast Helper ----------
  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // ---------- Alphabet Arrays ----------
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  const shiftedAlphabet = alphabet.map((_, idx) =>
    String.fromCharCode(((idx + shift) % 26) + 65)
  );

  // Floating letters for hero background (deterministic)
  const floatingLetters = [
    { char: "C", top: "10%", left: "5%", animationDelay: "0s" },
    { char: "I", top: "20%", left: "90%", animationDelay: "0.5s" },
    { char: "P", top: "60%", left: "8%", animationDelay: "1s" },
    { char: "H", top: "70%", left: "85%", animationDelay: "1.5s" },
    { char: "E", top: "40%", left: "15%", animationDelay: "2s" },
    { char: "R", top: "80%", left: "20%", animationDelay: "2.5s" },
    { char: "L", top: "30%", left: "50%", animationDelay: "3s" },
    { char: "A", top: "75%", left: "60%", animationDelay: "3.5s" },
    { char: "B", top: "15%", left: "35%", animationDelay: "4s" },
  ];

  return (
    <div className="caesar-page">
      {/* ---------- Toast ---------- */}
      {toast && (
        <div className="toast-notification" style={{ position: "fixed", top: 20, right: 20, zIndex: 9999 }}>
          <div className={`alert alert-${toast.type === "success" ? "success" : "danger"} shadow-lg`}>
            {toast.message}
          </div>
        </div>
      )}

      {/* ---------- Animated Hero Banner ---------- */}
      <section className="hero-banner">
        <div className="hero-bg-pattern"></div>
        <div className="floating-letters">
          {floatingLetters.map((item, idx) => (
            <span
              key={idx}
              className="floating-letter"
              style={{
                top: item.top,
                left: item.left,
                animationDelay: item.animationDelay,
              }}
            >
              {item.char}
            </span>
          ))}
        </div>
        <div className="cipher-wheel">
          <div className="wheel-ring">
            {alphabet.map((letter, idx) => (
              <span
                key={idx}
                className="wheel-letter"
                style={{ transform: `rotate(${idx * (360 / 26)}deg) translateY(-110px)` }}
              >
                {letter}
              </span>
            ))}
          </div>
        </div>
        <div className="container hero-content">
          <h1 className="hero-title">Caesar Cipher</h1>
          <p className="hero-subtitle fst-italic">
            "Veni, vidi, vici" — encrypted with a simple shift.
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

      {/* ---------- Main Content ---------- */}
      <div className="container py-5">
        <div className="row g-4">
          {/* ---------- Left Column: Theory ---------- */}
          <div className="col-lg-6">
            {/* Overview Card */}
            <div className="card info-card shadow-sm border-0 rounded-4 mb-4">
              <div className="card-body p-4">
                <h3 className="fw-bold mb-3">
                  <i className="bi bi-book me-2 text-primary"></i>What is Caesar Cipher?
                </h3>
                <p>
                  The Caesar cipher is one of the oldest and simplest encryption techniques.
                  It is a substitution cipher where each letter is replaced by another letter
                  a fixed number of positions down the alphabet.
                </p>
                <p className="fst-italic text-muted mb-0">
                  Named after Julius Caesar, who reportedly used it to communicate with his generals.
                </p>
              </div>
            </div>

            {/* Formula & Rules Card */}
            <div className="card info-card shadow-sm border-0 rounded-4 mb-4">
              <div className="card-body p-4">
                <h4 className="fw-bold mb-3">
                  <i className="bi bi-calculator me-2 text-primary"></i>Formula &amp; Rules
                </h4>
                <div className="alert alert-info fst-italic">
                  <strong>Encryption:</strong> E<sub>n</sub>(x) = (x + n) mod 26<br />
                  <strong>Decryption:</strong> D<sub>n</sub>(x) = (x - n) mod 26
                </div>
                <ul className="list-group list-group-flush">
                  <li className="list-group-item d-flex align-items-start">
                    <i className="bi bi-check-circle-fill text-success me-2 mt-1"></i>
                    Shift value <strong>n</strong> must be between 1 and 25.
                  </li>
                  <li className="list-group-item d-flex align-items-start">
                    <i className="bi bi-check-circle-fill text-success me-2 mt-1"></i>
                    Letters wrap around the alphabet (Z → A).
                  </li>
                  <li className="list-group-item d-flex align-items-start">
                    <i className="bi bi-check-circle-fill text-success me-2 mt-1"></i>
                    Non‑alphabetic characters remain unchanged.
                  </li>
                </ul>
              </div>
            </div>

            {/* Step-by-Step Example */}
            <div className="card info-card shadow-sm border-0 rounded-4">
              <div className="card-body p-4">
                <h4 className="fw-bold mb-3">
                  <i className="bi bi-play-circle me-2 text-primary"></i>Step-by-Step Example
                </h4>
                <p>
                  Watch how <strong>"HELLO"</strong> becomes <strong>"KHOOR"</strong> with shift = 3.
                </p>
                <div className="d-flex align-items-center gap-2 mb-3">
                  <input
                    type="text"
                    className="form-control"
                    value={exampleText}
                    onChange={(e) => setExampleText(e.target.value.toUpperCase())}
                    maxLength={10}
                  />
                  <span className="fw-bold">→</span>
                  <input
                    type="text"
                    className="form-control"
                    value={exampleResult}
                    readOnly
                  />
                </div>
                <button className="btn btn-primary btn-sm" onClick={runExampleAnimation}>
                  Animate
                </button>
                {animateExample && (
                  <div className="example-letters d-flex flex-wrap gap-2 mt-3">
                    {exampleText.split("").map((char, idx) => {
                      const isLetter = /[A-Z]/.test(char);
                      const shiftedChar = isLetter
                        ? String.fromCharCode(((char.charCodeAt(0) - 65 + 3) % 26) + 65)
                        : char;
                      return (
                        <div key={idx} className="letter-pair text-center">
                          <div className="letter-original">{char}</div>
                          <div className="letter-arrow">↓</div>
                          <div className="letter-shifted">{shiftedChar}</div>
                        </div>
                      );
                    })}
                  </div>
                )}
                <p className="fst-italic text-muted small mt-3">
                  * Only uppercase letters are transformed in this example.
                </p>
              </div>
            </div>
          </div>

          {/* ---------- Right Column: Interactive Tool ---------- */}
          <div className="col-lg-6">
            <div className="card tool-card shadow-sm border-0 rounded-4">
              <div className="card-body p-4">
                <h4 className="fw-bold mb-4">
                  <i className="bi bi-shield-lock me-2 text-primary"></i>Interactive Encryption Tool
                </h4>

                {/* Mode Toggle */}
                <div className="mb-3">
                  <label className="form-label fw-semibold">Mode</label>
                  <div className="btn-group w-100" role="group">
                    <button
                      className={`btn ${mode === "encrypt" ? "btn-primary" : "btn-outline-primary"}`}
                      onClick={() => setMode("encrypt")}
                    >
                      <i className="bi bi-lock me-1"></i> Encrypt
                    </button>
                    <button
                      className={`btn ${mode === "decrypt" ? "btn-primary" : "btn-outline-primary"}`}
                      onClick={() => setMode("decrypt")}
                    >
                      <i className="bi bi-unlock me-1"></i> Decrypt
                    </button>
                  </div>
                </div>

                {/* Shift Slider */}
                <div className="mb-4">
                  <label className="form-label fw-semibold">
                    Shift Amount: <span className="text-primary fw-bold">{shift}</span>
                  </label>
                  <input
                    type="range"
                    className="form-range"
                    min="1"
                    max="25"
                    value={shift}
                    onChange={(e) => setShift(parseInt(e.target.value))}
                  />
                  <div className="d-flex justify-content-between text-muted small">
                    <span>1</span>
                    <span>13</span>
                    <span>25</span>
                  </div>
                </div>

                {/* Alphabet Shift Visual */}
                <div className="mb-4">
                  <label className="form-label fw-semibold">Alphabet Shift</label>
                  <div className="row g-1 text-center">
                    {alphabet.map((letter, idx) => (
                      <div className="col-2" key={idx}>
                        <div className="small text-muted">{letter}</div>
                        <div className="small fw-bold text-primary">{shiftedAlphabet[idx]}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Input / Output */}
                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    {mode === "encrypt" ? "Plaintext" : "Ciphertext"}
                  </label>
                  <textarea
                    className="form-control"
                    rows="3"
                    value={plaintext}
                    onChange={(e) => setPlaintext(e.target.value)}
                    placeholder={mode === "encrypt" ? "Enter plaintext..." : "Enter ciphertext..."}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    {mode === "encrypt" ? "Ciphertext" : "Plaintext"}
                  </label>
                  <textarea
                    className="form-control bg-light"
                    rows="3"
                    value={ciphertext}
                    readOnly
                  />
                </div>

                {/* Completion Button */}
                <div className="text-center">
                  <button
                    className="btn btn-success btn-lg rounded-pill px-5"
                    onClick={handleComplete}
                    disabled={completed || !user || saving}
                  >
                    {saving ? (
                      <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                    ) : null}
                    {saving ? "Saving..." : completed ? "Already Completed" : "Mark as Completed (+10 pts)"}
                  </button>
                  {!user && (
                    <p className="text-muted small mt-2">
                      <a href="/login" className="text-decoration-none">Sign in</a> to earn points.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ---------- Navigation Buttons ---------- */}
        <div className="row mt-5">
          <div className="col-12">
            <div className="d-flex justify-content-between align-items-center navigation-buttons">
              <button
                className="btn btn-outline-primary btn-lg rounded-pill px-4 nav-btn prev-btn"
                onClick={() => window.location.href = "/learn"}
              >
                <i className="bi bi-arrow-left me-2"></i> Previous
              </button>
              {completed ? (
                <button
                  className="btn btn-primary btn-lg rounded-pill px-5 nav-btn next-btn"
                  onClick={() => window.location.href = "/learn/playfair"}
                >
                  Next: Playfair <i className="bi bi-arrow-right ms-2"></i>
                </button>
              ) : (
                <button
                  className="btn btn-secondary btn-lg rounded-pill px-5 nav-btn next-btn disabled"
                  disabled
                >
                  Next: Playfair <i className="bi bi-arrow-right ms-2"></i>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ---------- CSS Animations ---------- */}
      <style jsx>{`
        .caesar-page {
          background: #f8fafc;
          min-height: 100vh;
        }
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
        @keyframes pulse {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 1; }
        }
        .hero-content {
          position: relative;
          z-index: 2;
          text-align: center;
          color: white;
        }
        .hero-title {
          font-size: 5rem;
          font-weight: 900;
          margin-bottom: 0.5rem;
          background: linear-gradient(90deg, #fff, #e0e7ff);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: fadeInDown 1s ease;
        }
        .hero-subtitle {
          font-size: 1.8rem;
          opacity: 0.9;
          animation: fadeInUp 1s ease 0.2s both;
        }
        @keyframes fadeInDown {
          from { opacity: 0; transform: translateY(-40px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(40px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .floating-letters {
          position: absolute;
          inset: 0;
          pointer-events: none;
        }
        .floating-letter {
          position: absolute;
          font-size: 4rem;
          font-weight: bold;
          color: rgba(255,255,255,0.15);
          animation: float 8s ease-in-out infinite;
        }
        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-40px) rotate(15deg); }
        }
        .cipher-wheel {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 250px;
          height: 250px;
          border-radius: 50%;
          border: 2px solid rgba(255,255,255,0.2);
          animation: rotateWheel 20s linear infinite;
          pointer-events: none;
        }
        @keyframes rotateWheel {
          from { transform: translate(-50%, -50%) rotate(0deg); }
          to { transform: translate(-50%, -50%) rotate(360deg); }
        }
        .wheel-ring {
          position: relative;
          width: 100%;
          height: 100%;
        }
        .wheel-letter {
          position: absolute;
          top: 50%;
          left: 50%;
          font-size: 1rem;
          color: rgba(255,255,255,0.6);
          transform-origin: 0 0;
        }
        .scroll-indicator {
          position: absolute;
          bottom: 20px;
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
        }
        .scroll-indicator span {
          display: block;
          width: 10px;
          height: 10px;
          border-right: 2px solid white;
          border-bottom: 2px solid white;
          transform: rotate(45deg);
          animation: scrollAnim 1.5s infinite;
        }
        .scroll-indicator span:nth-child(2) {
          animation-delay: 0.2s;
        }
        .scroll-indicator span:nth-child(3) {
          animation-delay: 0.4s;
        }
        @keyframes scrollAnim {
          0% { opacity: 0; transform: rotate(45deg) translate(0,0); }
          50% { opacity: 1; }
          100% { opacity: 0; transform: rotate(45deg) translate(10px,10px); }
        }
        .card {
          transition: box-shadow 0.3s ease, transform 0.3s ease;
        }
        .card:hover {
          box-shadow: 0 15px 30px rgba(0,0,0,0.15) !important;
          transform: translateY(-8px);
        }
        .letter-pair {
          border: 1px solid #dee2e6;
          border-radius: 8px;
          padding: 8px;
          min-width: 50px;
          transition: all 0.2s;
        }
        .letter-pair:hover {
          transform: translateY(-5px);
          box-shadow: 0 5px 15px rgba(0,0,0,0.1);
        }
        .letter-original {
          font-weight: bold;
        }
        .letter-arrow {
          color: #6c757d;
        }
        .letter-shifted {
          font-weight: bold;
          color: #2563eb;
        }
        .form-range::-webkit-slider-thumb {
          background: #2563eb;
          box-shadow: 0 0 0 0.2rem rgba(37, 99, 235, 0.25);
        }
        .form-range::-moz-range-thumb {
          background: #2563eb;
          box-shadow: 0 0 0 0.2rem rgba(37, 99, 235, 0.25);
        }
        .toast-notification {
          animation: slideIn 0.3s ease-out;
        }
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }

        /* Navigation buttons */
        .nav-btn {
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
        }
        .nav-btn:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 20px rgba(0,0,0,0.15);
        }
        .nav-btn:active {
          transform: translateY(0);
        }
        .prev-btn::before,
        .next-btn::before {
          content: "";
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
          transition: left 0.5s ease;
        }
        .prev-btn:hover::before,
        .next-btn:hover::before {
          left: 100%;
        }

        @media (max-width: 768px) {
          .hero-title { font-size: 3rem; }
          .hero-subtitle { font-size: 1.4rem; }
          .floating-letter { font-size: 2.5rem; }
          .cipher-wheel { width: 180px; height: 180px; }
          .wheel-letter { font-size: 0.8rem; }
        }
      `}</style>
    </div>
  );
}
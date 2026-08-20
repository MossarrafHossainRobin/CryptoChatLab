"use client";

import { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase";
import {
  doc,
  onSnapshot,
  updateDoc,
  increment,
  arrayUnion,
} from "firebase/firestore";
import {
  ShieldCheck,
  Trophy,
  Lock,
  CheckCircle2,
  ArrowRight,
  Lightbulb,
  BookOpen,
} from "lucide-react";

/* ------------------------- Utility Functions for Algorithms ------------------------- */

function normalizeText(text) {
  return text.toUpperCase().replace(/[^A-Z]/g, "");
}

function caesarEncrypt(text, shift) {
  shift = Number(shift) || 0;
  return normalizeText(text).replace(/[A-Z]/g, (ch) =>
    String.fromCharCode(((ch.charCodeAt(0) - 65 + shift) % 26) + 65)
  );
}

function caesarDecrypt(text, shift) {
  shift = Number(shift) || 0;
  return normalizeText(text).replace(/[A-Z]/g, (ch) =>
    String.fromCharCode(((ch.charCodeAt(0) - 65 - shift + 26) % 26) + 65)
  );
}

function vigenereEncrypt(text, key) {
  const plain = normalizeText(text);
  const k = normalizeText(key);
  if (!plain || !k) return "";
  let result = "";
  for (let i = 0; i < plain.length; i++) {
    const p = plain.charCodeAt(i) - 65;
    const kv = k.charCodeAt(i % k.length) - 65;
    result += String.fromCharCode(((p + kv) % 26) + 65);
  }
  return result;
}

function vigenereDecrypt(text, key) {
  const cipher = normalizeText(text);
  const k = normalizeText(key);
  if (!cipher || !k) return "";
  let result = "";
  for (let i = 0; i < cipher.length; i++) {
    const c = cipher.charCodeAt(i) - 65;
    const kv = k.charCodeAt(i % k.length) - 65;
    result += String.fromCharCode(((c - kv + 26) % 26) + 65);
  }
  return result;
}

function railFenceEncrypt(text, rails) {
  const clean = normalizeText(text);
  if (!clean || rails < 2) return clean;
  const fence = Array.from({ length: rails }, () => []);
  let row = 0, dir = 1;
  for (const ch of clean) {
    fence[row].push(ch);
    row += dir;
    if (row === rails - 1 || row === 0) dir *= -1;
  }
  return fence.flat().join("");
}

function railFenceDecrypt(text, rails) {
  const clean = normalizeText(text);
  if (!clean || rails < 2) return clean;
  const len = clean.length;
  const pattern = [];
  let row = 0, dir = 1;
  for (let i = 0; i < len; i++) {
    pattern.push(row);
    row += dir;
    if (row === rails - 1 || row === 0) dir *= -1;
  }
  const counts = Array(rails).fill(0);
  pattern.forEach((r) => counts[r]++);
  const railsChars = [];
  let idx = 0;
  for (let r = 0; r < rails; r++) {
    railsChars.push(clean.slice(idx, idx + counts[r]).split(""));
    idx += counts[r];
  }
  let result = "";
  row = 0; dir = 1;
  for (let i = 0; i < len; i++) {
    result += railsChars[row].shift();
    row += dir;
    if (row === rails - 1 || row === 0) dir *= -1;
  }
  return result;
}

function getColumnOrder(key) {
  const cleanKey = normalizeText(key);
  if (!cleanKey) return [];
  return cleanKey
    .split("")
    .map((letter, idx) => ({ letter, idx }))
    .sort((a, b) => a.letter.localeCompare(b.letter) || a.idx - b.idx)
    .map((item) => item.idx);
}

function columnarEncrypt(text, key) {
  const cleanText = normalizeText(text);
  const cleanKey = normalizeText(key);
  if (!cleanText || !cleanKey) return "";
  const cols = cleanKey.length;
  const rows = Math.ceil(cleanText.length / cols);
  const padded = cleanText.padEnd(rows * cols, "X");
  const matrix = [];
  for (let r = 0; r < rows; r++) {
    matrix.push(padded.slice(r * cols, (r + 1) * cols).split(""));
  }
  const order = getColumnOrder(cleanKey);
  let result = "";
  for (const col of order) {
    for (let r = 0; r < rows; r++) {
      result += matrix[r][col];
    }
  }
  return result;
}

function columnarDecrypt(text, key) {
  const cleanText = normalizeText(text);
  const cleanKey = normalizeText(key);
  if (!cleanText || !cleanKey) return "";
  const cols = cleanKey.length;
  const rows = Math.ceil(cleanText.length / cols);
  const order = getColumnOrder(cleanKey);
  const emptyCells = rows * cols - cleanText.length;
  const colLengths = Array(cols).fill(rows);
  for (let i = 0; i < emptyCells; i++) {
    const pos = order.length - 1 - i;
    if (pos >= 0) colLengths[order[pos]] = rows - 1;
  }
  const matrix = Array.from({ length: rows }, () => Array(cols).fill(""));
  let idx = 0;
  for (const col of order) {
    for (let r = 0; r < colLengths[col]; r++) {
      matrix[r][col] = cleanText[idx++];
    }
  }
  return matrix.flat().join("");
}

/* ------------------------- Challenge Definitions ------------------------- */

const challenges = [
  {
    id: "caesar-decrypt-1",
    title: "Caesar Decryption",
    description: "Decrypt the message using a Caesar cipher.",
    algorithm: "caesar",
    mode: "decrypt",
    input: "KHOOR ZRUOG",
    key: 3,
    points: 10,
    difficulty: "Beginner",
    hint: "Shift each letter backward by the key.",
  },
  {
    id: "caesar-encrypt-1",
    title: "Caesar Encryption",
    description: "Encrypt the message using a Caesar cipher.",
    algorithm: "caesar",
    mode: "encrypt",
    input: "HELLO WORLD",
    key: 5,
    points: 10,
    difficulty: "Beginner",
    hint: "Shift each letter forward by the key.",
  },
  {
    id: "vigenere-decrypt-1",
    title: "Vigenère Decryption",
    description: "Decrypt the ciphertext using the Vigenère cipher.",
    algorithm: "vigenere",
    mode: "decrypt",
    input: "RIJVSUYVJN",
    key: "KEY",
    points: 15,
    difficulty: "Intermediate",
    hint: "Use the Vigenère square or formula with keyword KEY.",
  },
  {
    id: "vigenere-encrypt-1",
    title: "Vigenère Encryption",
    description: "Encrypt the plaintext using the Vigenère cipher.",
    algorithm: "vigenere",
    mode: "encrypt",
    input: "HELLOWORLD",
    key: "CIPHER",
    points: 15,
    difficulty: "Intermediate",
    hint: "Align the keyword repeatedly and add letter values.",
  },
  {
    id: "railfence-decrypt-1",
    title: "Rail Fence Decryption",
    description: "Recover the plaintext from the rail fence cipher.",
    algorithm: "railfence",
    mode: "decrypt",
    input: "HOLELWRDLO",
    key: 3,
    points: 15,
    difficulty: "Intermediate",
    hint: "Use 3 rails and read the zigzag pattern.",
  },
  {
    id: "columnar-encrypt-1",
    title: "Columnar Transposition",
    description: "Encrypt the message using columnar transposition.",
    algorithm: "columnar",
    mode: "encrypt",
    input: "ATTACKATDAWN",
    key: "ZEBRAS",
    points: 20,
    difficulty: "Advanced",
    hint: "Arrange letters into columns and read them in key order.",
  },
];

/* ------------------------- Compute Expected Answer ------------------------- */

function computeAnswer(challenge) {
  switch (challenge.algorithm) {
    case "caesar":
      return challenge.mode === "encrypt"
        ? caesarEncrypt(challenge.input, challenge.key)
        : caesarDecrypt(challenge.input, challenge.key);
    case "vigenere":
      return challenge.mode === "encrypt"
        ? vigenereEncrypt(challenge.input, challenge.key)
        : vigenereDecrypt(challenge.input, challenge.key);
    case "railfence":
      return challenge.mode === "encrypt"
        ? railFenceEncrypt(challenge.input, challenge.key)
        : railFenceDecrypt(challenge.input, challenge.key);
    case "columnar":
      return challenge.mode === "encrypt"
        ? columnarEncrypt(challenge.input, challenge.key)
        : columnarDecrypt(challenge.input, challenge.key);
    default:
      return "";
  }
}

/* ------------------------- Main Challenge Board ------------------------- */

export default function ChallengeBoard() {
  const { user, loading } = useAuth();
  const [progress, setProgress] = useState({
    points: 0,
    completedChallenges: [],
  });
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState({});
  const [toast, setToast] = useState(null);

  // Real‑time progress from Firestore
  useEffect(() => {
    if (!user) return;
    const ref = doc(db, "userStates", user.uid);
    const unsub = onSnapshot(ref, (snap) => {
      if (snap.exists()) {
        setProgress({
          points: snap.data().points || 0,
          completedChallenges: snap.data().completedChallenges || [],
        });
      }
    });
    return () => unsub();
  }, [user]);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleAnswerChange = (id, value) => {
    setAnswers((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (challenge) => {
    if (!user) {
      showToast("Please sign in to submit answers.", "danger");
      return;
    }
    if (!answers[challenge.id]?.trim()) {
      showToast("Please enter your answer.", "danger");
      return;
    }
    const userAnswer = normalizeText(answers[challenge.id]);
    const expected = computeAnswer(challenge);
    if (userAnswer !== expected) {
      showToast("Incorrect answer. Try again.", "danger");
      return;
    }

    setSubmitting((prev) => ({ ...prev, [challenge.id]: true }));
    try {
      const ref = doc(db, "userStates", user.uid);
      await updateDoc(ref, {
        points: increment(challenge.points),
        completedChallenges: arrayUnion(challenge.id),
      });
      showToast(`Correct! You earned ${challenge.points} points.`, "success");
    } catch (error) {
      console.error("Error updating progress:", error);
      showToast("Failed to save progress. Please try again.", "danger");
    } finally {
      setSubmitting((prev) => ({ ...prev, [challenge.id]: false }));
    }
  };

  if (loading) {
    return (
      <div className="d-flex align-items-center justify-content-center min-vh-100 bg-light">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="challenge-board bg-light min-vh-100">
      {toast && (
        <div
          className="toast-notification"
          style={{ position: "fixed", top: 20, right: 20, zIndex: 9999 }}
        >
          <div className={`alert alert-${toast.type} shadow-lg`}>{toast.message}</div>
        </div>
      )}

      {/* Header */}
      <section className="challenge-header">
        <div className="container py-5">
          <div className="text-center">
            <Trophy size={48} className="text-white mb-3" />
            <h1 className="display-4 fw-bold text-white">Cryptography Challenges</h1>
            <p className="lead text-white-50">
              Solve real cryptographic puzzles and earn points.
            </p>
            {user && (
              <div className="d-flex justify-content-center gap-3 mt-4">
                <span className="badge bg-white text-primary p-2 px-4">
                  Points: {progress.points}
                </span>
                <span className="badge bg-white text-success p-2 px-4">
                  Solved: {progress.completedChallenges.length}/{challenges.length}
                </span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Challenge Grid */}
      <div className="container py-4">
        {!user ? (
          <div className="card border-0 shadow-sm rounded-4 p-5 text-center">
            <Lock size={32} className="text-muted mb-3" />
            <h4 className="fw-bold">Sign In Required</h4>
            <p className="text-muted">Please sign in to view and solve challenges.</p>
            <a href="/login" className="btn btn-primary rounded-pill px-4">
              Sign In
            </a>
          </div>
        ) : (
          <div className="row g-4">
            {challenges.map((challenge, idx) => {
              const solved = progress.completedChallenges.includes(challenge.id);
              const expected = computeAnswer(challenge);
              return (
                <div key={challenge.id} className="col-md-6 col-lg-4">
                  <div
                    className={`card border-0 shadow-sm rounded-4 h-100 ${
                      solved ? "bg-success bg-opacity-10" : ""
                    }`}
                  >
                    <div className="card-body p-4 d-flex flex-column">
                      <div className="d-flex justify-content-between align-items-start mb-3">
                        <span
                          className="rounded-3 p-2 text-white"
                          style={{ background: "linear-gradient(135deg, #2563eb, #1e40af)" }}
                        >
                          <BookOpen size={20} />
                        </span>
                        <div className="text-end">
                          <span className={`badge ${
                            challenge.difficulty === "Beginner"
                              ? "bg-success"
                              : challenge.difficulty === "Intermediate"
                              ? "bg-warning text-dark"
                              : "bg-danger"
                          }`}>
                            {challenge.difficulty}
                          </span>
                        </div>
                      </div>

                      <h5 className="fw-bold mb-2">{challenge.title}</h5>
                      <p className="text-muted small mb-3">{challenge.description}</p>

                      <div className="bg-light rounded-3 p-3 mb-3">
                        <div className="small text-muted mb-1">
                          {challenge.mode === "encrypt" ? "Plaintext" : "Ciphertext"}
                        </div>
                        <div className="fw-bold text-break">{challenge.input}</div>
                        <div className="small text-muted mt-2">Key: {challenge.key}</div>
                      </div>

                      {solved ? (
                        <div className="text-center mt-auto">
                          <CheckCircle2 size={24} className="text-success mb-2" />
                          <span className="badge bg-success">Solved</span>
                        </div>
                      ) : (
                        <div className="mt-auto">
                          <label className="form-label small fw-semibold">Your Answer</label>
                          <input
                            type="text"
                            className="form-control mb-3"
                            placeholder="Enter plaintext or ciphertext"
                            value={answers[challenge.id] || ""}
                            onChange={(e) => handleAnswerChange(challenge.id, e.target.value)}
                          />
                          <button
                            className="btn btn-primary w-100 rounded-pill fw-semibold"
                            onClick={() => handleSubmit(challenge)}
                            disabled={submitting[challenge.id]}
                          >
                            {submitting[challenge.id] ? (
                              <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                            ) : (
                              <ArrowRight size={16} className="me-2" />
                            )}
                            Submit
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <style jsx>{`
        .challenge-header {
          background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 40%, #2563eb 100%);
          position: relative;
          overflow: hidden;
        }
        .challenge-header::before {
          content: '';
          position: absolute;
          width: 400px;
          height: 400px;
          background: rgba(255,255,255,0.05);
          border-radius: 50%;
          top: -100px;
          right: -100px;
        }
        .challenge-header::after {
          content: '';
          position: absolute;
          width: 300px;
          height: 300px;
          background: rgba(255,255,255,0.03);
          border-radius: 50%;
          bottom: -80px;
          left: -80px;
        }
        .toast-notification {
          animation: slideIn 0.3s ease-out;
        }
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
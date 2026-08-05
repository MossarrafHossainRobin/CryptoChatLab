"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  KeyRound,
  Lightbulb,
  LockKeyhole,
  RefreshCcw,
  ShieldCheck,
  Trophy,
  XCircle,
} from "lucide-react";
import {
  doc,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";

import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase";

const challengeData = [
  {
    id: "caesar-01",
    title: "Caesar Cipher Decryption",
    category: "Caesar Cipher",
    level: "Beginner",
    points: 10,
    question:
      "Decrypt the ciphertext KHOOR using Caesar Cipher with key 3.",
    answer: "HELLO",
    hint: "Move every ciphertext letter three positions backward.",
  },
  {
    id: "vigenere-01",
    title: "Vigenère Cipher",
    category: "Vigenère Cipher",
    level: "Intermediate",
    points: 20,
    question:
      "Decrypt RIJVS using the Vigenère key KEY.",
    answer: "HELLO",
    hint: "Repeat the key and subtract each key-letter position.",
  },
  {
    id: "affine-01",
    title: "Affine Cipher Calculation",
    category: "Affine Cipher",
    level: "Intermediate",
    points: 25,
    question:
      "Using E(x) = (5x + 8) mod 26, encrypt the letter H.",
    answer: "R",
    hint: "H has position 7 when A = 0.",
  },
  {
    id: "rail-fence-01",
    title: "Rail Fence Reconstruction",
    category: "Rail Fence Cipher",
    level: "Intermediate",
    points: 25,
    question:
      "Decrypt HLOEL using a 2-rail Rail Fence Cipher.",
    answer: "HELLO",
    hint: "Place the first half on rail one and the second half on rail two.",
  },
  {
    id: "playfair-01",
    title: "Playfair Preparation",
    category: "Playfair Cipher",
    level: "Advanced",
    points: 30,
    question:
      "Prepare the plaintext BALLOON into Playfair digraphs. Write without spaces.",
    answer: "BALXLOON",
    hint: "Insert X between repeated letters in the same pair.",
  },
  {
    id: "rsa-01",
    title: "RSA Public Key",
    category: "RSA",
    level: "Advanced",
    points: 40,
    question:
      "If p = 3 and q = 11, what is n in RSA?",
    answer: "33",
    hint: "Calculate n = p × q.",
  },
];

function normalizeAnswer(value) {
  return String(value || "")
    .trim()
    .replace(/\s+/g, "")
    .toUpperCase();
}

function LevelBadge({ level }) {
  const classes = {
    Beginner:
      "border-green-200 bg-green-50 text-green-800",
    Intermediate:
      "border-amber-200 bg-amber-50 text-amber-800",
    Advanced:
      "border-black bg-black text-white",
  };

  return (
    <span
      className={`rounded-full border px-3 py-1 text-xs font-bold ${
        classes[level] || classes.Beginner
      }`}
    >
      {level}
    </span>
  );
}

export default function ChallengeBoard() {
  const { user, loading, authLoading } = useAuth();

  const isAuthLoading = loading ?? authLoading ?? false;

  const [answers, setAnswers] = useState({});
  const [results, setResults] = useState({});
  const [visibleHints, setVisibleHints] = useState({});
  const [savingId, setSavingId] = useState("");
  const [error, setError] = useState("");

  const solvedCount = useMemo(() => {
    return Object.values(results).filter(
      (result) => result === "correct"
    ).length;
  }, [results]);

  const earnedPoints = useMemo(() => {
    return challengeData.reduce((total, challenge) => {
      return results[challenge.id] === "correct"
        ? total + challenge.points
        : total;
    }, 0);
  }, [results]);

  function updateAnswer(challengeId, value) {
    setAnswers((current) => ({
      ...current,
      [challengeId]: value,
    }));

    setResults((current) => ({
      ...current,
      [challengeId]: undefined,
    }));

    setError("");
  }

  async function saveChallengeProgress(challenge) {
    if (!user?.uid) return;

    await setDoc(
      doc(db, "challengeProgress", user.uid),
      {
        uid: user.uid,

        completed: {
          [challenge.id]: {
            challengeId: challenge.id,
            title: challenge.title,
            category: challenge.category,
            points: challenge.points,
            completedAt: new Date().toISOString(),
          },
        },

        lastCompletedChallenge: challenge.id,
        lastActivityAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  }

  async function checkAnswer(challenge) {
    setError("");

    if (!user) {
      setError(
        "You must log in before submitting answers and saving progress."
      );
      return;
    }

    const submittedAnswer = normalizeAnswer(
      answers[challenge.id]
    );

    if (!submittedAnswer) {
      setResults((current) => ({
        ...current,
        [challenge.id]: "empty",
      }));
      return;
    }

    const correctAnswer = normalizeAnswer(
      challenge.answer
    );

    if (submittedAnswer !== correctAnswer) {
      setResults((current) => ({
        ...current,
        [challenge.id]: "incorrect",
      }));
      return;
    }

    setResults((current) => ({
      ...current,
      [challenge.id]: "correct",
    }));

    try {
      setSavingId(challenge.id);
      await saveChallengeProgress(challenge);
    } catch (saveError) {
      console.error(
        "Challenge progress save error:",
        saveError
      );

      setError(
        saveError?.code === "permission-denied"
          ? "Firestore denied progress saving. Check the challengeProgress rules."
          : "The answer is correct, but progress could not be saved."
      );
    } finally {
      setSavingId("");
    }
  }

  function resetChallenges() {
    setAnswers({});
    setResults({});
    setVisibleHints({});
    setError("");
  }

  return (
    <main className="min-h-screen bg-white text-black">
      <section className="border-bottom border-success-subtle bg-success text-white">
        <div className="container py-5">
          <div className="row align-items-center g-4">
            <div className="col-lg-8">
              <div className="mb-3 d-inline-flex align-items-center gap-2 rounded-pill bg-white bg-opacity-10 px-3 py-2 small fw-bold">
                <Trophy size={17} />
                Interactive practice
              </div>

              <h1 className="display-5 fw-bold">
                Cryptography Challenges
              </h1>

              <p className="mb-0 mt-3 fs-5 text-white-50">
                Solve encryption and decryption problems,
                receive instant feedback and save your
                learning progress.
              </p>
            </div>

            <div className="col-lg-4">
              <div className="rounded-4 border border-white border-opacity-25 bg-black bg-opacity-25 p-4">
                <div className="row text-center">
                  <div className="col-6">
                    <p className="mb-1 small text-white-50">
                      Solved
                    </p>

                    <p className="mb-0 fs-2 fw-bold">
                      {solvedCount}/{challengeData.length}
                    </p>
                  </div>

                  <div className="col-6 border-start border-white border-opacity-25">
                    <p className="mb-1 small text-white-50">
                      Points
                    </p>

                    <p className="mb-0 fs-2 fw-bold">
                      {earnedPoints}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container py-5">
        {!isAuthLoading && !user && (
          <div className="mb-4 rounded-4 border border-success-subtle bg-success-subtle p-4">
            <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
              <div className="d-flex align-items-start gap-3">
                <div className="d-flex h-12 w-12 shrink-0 align-items-center justify-content-center rounded-circle bg-success text-white">
                  <LockKeyhole size={23} />
                </div>

                <div>
                  <h2 className="h5 fw-bold text-black">
                    Login is required to submit
                  </h2>

                  <p className="mb-0 text-secondary">
                    You may read every challenge without an
                    account. Log in when you want to check an
                    answer and save your progress.
                  </p>
                </div>
              </div>

              <Link
                href="/login?redirect=/challenges"
                className="btn btn-success d-inline-flex align-items-center justify-content-center gap-2 rounded-3 px-4 py-3 fw-bold"
              >
                One-tap login
                <ChevronRight size={18} />
              </Link>
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="alert alert-danger d-flex align-items-center gap-2 rounded-3"
          >
            <CircleAlert size={20} />
            <span>{error}</span>
          </div>
        )}

        <div className="mb-4 d-flex flex-wrap align-items-center justify-content-between gap-3">
          <div>
            <h2 className="mb-1 h3 fw-bold">
              Available challenges
            </h2>

            <p className="mb-0 text-secondary">
              Start with classical ciphers and continue to
              modern cryptography.
            </p>
          </div>

          <button
            type="button"
            onClick={resetChallenges}
            className="btn btn-outline-success d-inline-flex align-items-center gap-2 rounded-3 fw-bold"
          >
            <RefreshCcw size={17} />
            Reset answers
          </button>
        </div>

        <div className="row g-4">
          {challengeData.map((challenge, index) => {
            const result = results[challenge.id];
            const hintVisible =
              visibleHints[challenge.id];

            return (
              <div
                key={challenge.id}
                className="col-12 col-xl-6"
              >
                <article className="card h-100 overflow-hidden rounded-4 border-success-subtle shadow-sm">
                  <div className="card-body p-4">
                    <div className="mb-4 d-flex align-items-start justify-content-between gap-3">
                      <div className="d-flex align-items-center gap-3">
                        <div className="d-flex h-12 w-12 shrink-0 align-items-center justify-content-center rounded-3 bg-success text-white fw-bold">
                          {index + 1}
                        </div>

                        <div>
                          <p className="mb-1 small fw-bold text-success">
                            {challenge.category}
                          </p>

                          <h3 className="mb-0 h5 fw-bold">
                            {challenge.title}
                          </h3>
                        </div>
                      </div>

                      <LevelBadge
                        level={challenge.level}
                      />
                    </div>

                    <div className="mb-4 rounded-3 bg-success-subtle p-4">
                      <p className="mb-0 fw-semibold">
                        {challenge.question}
                      </p>
                    </div>

                    <label
                      htmlFor={`answer-${challenge.id}`}
                      className="form-label d-flex align-items-center gap-2 fw-bold"
                    >
                      <KeyRound size={17} />
                      Your answer
                    </label>

                    <input
                      id={`answer-${challenge.id}`}
                      type="text"
                      value={answers[challenge.id] || ""}
                      onChange={(event) =>
                        updateAnswer(
                          challenge.id,
                          event.target.value
                        )
                      }
                      placeholder="Enter your answer"
                      className={`form-control form-control-lg rounded-3 ${
                        result === "correct"
                          ? "is-valid"
                          : result === "incorrect" ||
                              result === "empty"
                            ? "is-invalid"
                            : ""
                      }`}
                    />

                    {result === "correct" && (
                      <div className="valid-feedback d-flex align-items-center gap-2 fw-bold">
                        <CheckCircle2 size={17} />
                        Correct answer. Progress saved.
                      </div>
                    )}

                    {result === "incorrect" && (
                      <div className="invalid-feedback d-flex align-items-center gap-2 fw-bold">
                        <XCircle size={17} />
                        That answer is not correct. Try again.
                      </div>
                    )}

                    {result === "empty" && (
                      <div className="invalid-feedback">
                        Enter an answer before checking.
                      </div>
                    )}

                    {hintVisible && (
                      <div className="mt-3 rounded-3 border border-warning-subtle bg-warning-subtle p-3">
                        <div className="d-flex align-items-start gap-2">
                          <Lightbulb
                            size={19}
                            className="mt-1 shrink-0 text-warning-emphasis"
                          />

                          <div>
                            <p className="mb-1 fw-bold">
                              Hint
                            </p>

                            <p className="mb-0 small">
                              {challenge.hint}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="mt-4 d-flex flex-wrap align-items-center justify-content-between gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setVisibleHints((current) => ({
                            ...current,
                            [challenge.id]:
                              !current[challenge.id],
                          }))
                        }
                        className="btn btn-light d-inline-flex align-items-center gap-2 rounded-3 fw-bold"
                      >
                        <Lightbulb size={17} />

                        {hintVisible
                          ? "Hide hint"
                          : "Show hint"}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          checkAnswer(challenge)
                        }
                        disabled={
                          savingId === challenge.id ||
                          isAuthLoading
                        }
                        className="btn btn-success d-inline-flex align-items-center gap-2 rounded-3 px-4 fw-bold"
                      >
                        <ShieldCheck size={18} />

                        {savingId === challenge.id
                          ? "Saving..."
                          : "Check answer"}
                      </button>
                    </div>
                  </div>

                  <div className="card-footer d-flex align-items-center justify-content-between border-success-subtle bg-white px-4 py-3">
                    <span className="small text-secondary">
                      Reward
                    </span>

                    <span className="fw-bold text-success">
                      {challenge.points} points
                    </span>
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
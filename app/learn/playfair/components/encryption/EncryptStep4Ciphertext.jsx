"use client";

import {
  Check,
  CheckCircle2,
  Clipboard,
  ClipboardCheck,
  KeyRound,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

function normalizeLetters(value) {
  return String(value || "")
    .toUpperCase()
    .replace(/J/g, "I")
    .replace(/[^A-Z]/g, "");
}

function createCompletionKey({
  mode,
  keyword,
  input,
}) {
  const normalizedKeyword =
    normalizeLetters(keyword);

  const normalizedInput =
    normalizeLetters(input);

  return [
    "cryptochat",
    "playfair",
    mode,
    normalizedKeyword,
    normalizedInput,
    "completed",
  ].join("-");
}

export default function EncryptStep4Ciphertext({
  mode = "encrypt",
  keyword = "",
  input = "",
  plaintext = "",
  ciphertext = "",
  transformedPairs = [],
  finalOutput = "",
  probablePlaintext = "",
  isCompleted = false,
  onComplete,
}) {
  const reduceMotion =
    useReducedMotion();

  const [completed, setCompleted] =
    useState(false);

  const [copied, setCopied] =
    useState(false);

  const sourceInput =
    input ||
    (
      mode === "encrypt"
        ? plaintext
        : ciphertext
    );

  const normalizedKeyword =
    normalizeLetters(keyword);

  const normalizedInput =
    normalizeLetters(sourceInput);

  const normalizedOutput =
    normalizeLetters(finalOutput);

  const completionKey =
    useMemo(
      () =>
        createCompletionKey({
          mode,
          keyword,
          input: sourceInput,
        }),
      [
        mode,
        keyword,
        sourceInput,
      ]
    );

  const inputLabel =
    mode === "encrypt"
      ? "Plaintext"
      : "Ciphertext";

  const outputLabel =
    mode === "encrypt"
      ? "Final Ciphertext"
      : "Decrypted Plaintext";

  const lessonTitle =
    mode === "encrypt"
      ? "Encryption Completed"
      : "Decryption Completed";

  useEffect(() => {
    try {
      const savedStatus =
        window.localStorage.getItem(
          completionKey
        );

      setCompleted(
        isCompleted ||
        savedStatus === "true"
      );
    } catch (error) {
      console.error(
        "[Playfair completion restore failed]",
        error
      );

      setCompleted(
        Boolean(isCompleted)
      );
    }
  }, [
    completionKey,
    isCompleted,
  ]);

  async function copyResult() {
    if (!normalizedOutput) {
      return;
    }

    try {
      await navigator.clipboard.writeText(
        normalizedOutput
      );

      setCopied(true);

      window.setTimeout(
        () => setCopied(false),
        1500
      );
    } catch (error) {
      console.error(
        "[Playfair result copy failed]",
        error
      );
    }
  }

  function completeLesson() {
    try {
      window.localStorage.setItem(
        completionKey,
        "true"
      );
    } catch (error) {
      console.error(
        "[Playfair completion save failed]",
        error
      );
    }

    setCompleted(true);

    if (
      typeof onComplete ===
      "function"
    ) {
      onComplete({
        mode,
        keyword:
          normalizedKeyword,
        input:
          normalizedInput,
        output:
          normalizedOutput,
        totalPairs:
          transformedPairs.length,
      });
    }
  }

  return (
    <section
      id="playfair-step-4"
      className="overflow-hidden rounded-[26px] border border-slate-200 bg-white shadow-sm"
    >
      {/* Header */}
      <header className="border-b border-slate-100 px-4 py-4 sm:px-6 sm:py-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <span
                className={`
                  flex
                  h-8
                  w-8
                  items-center
                  justify-center
                  rounded-xl
                  text-xs
                  font-black
                  italic
                  text-white
                  shadow-sm
                  ${
                    completed
                      ? "bg-green-700"
                      : "bg-blue-600"
                  }
                `}
              >
                {completed ? (
                  <Check size={16} />
                ) : (
                  4
                )}
              </span>

              <span
                className={`
                  text-xs
                  font-black
                  italic
                  uppercase
                  tracking-[0.18em]
                  ${
                    completed
                      ? "text-green-700"
                      : "text-blue-700"
                  }
                `}
              >
                {completed
                  ? "Step Completed"
                  : "Step 4"}
              </span>
            </div>

            <h2 className="mb-0 mt-3 text-xl font-black italic text-black sm:text-2xl">
              Generate the Final Result
            </h2>

            <p className="mb-0 mt-2 max-w-2xl text-sm font-semibold leading-6 text-slate-600">
              Combine every transformed pair
              in its original order to produce
              the final Playfair Cipher result.
            </p>
          </div>

          <motion.div
            initial={
              reduceMotion
                ? false
                : {
                    opacity: 0,
                    scale: 0.9,
                  }
            }
            animate={{
              opacity: 1,
              scale: 1,
            }}
            className={`
              inline-flex
              w-fit
              items-center
              gap-2
              rounded-2xl
              border
              px-4
              py-3
              ${
                completed
                  ? "border-green-200 bg-green-50 text-green-800"
                  : "border-blue-100 bg-blue-50 text-blue-800"
              }
            `}
          >
            {completed ? (
              <CheckCircle2 size={18} />
            ) : (
              <ShieldCheck size={18} />
            )}

            <div>
              <p className="mb-0 text-[9px] font-black italic uppercase tracking-wider">
                Lesson Status
              </p>

              <p className="mb-0 mt-0.5 text-sm font-black italic text-black">
                {completed
                  ? "Completed"
                  : "Final Review"}
              </p>
            </div>
          </motion.div>
        </div>
      </header>

      <div className="p-4 sm:p-6">
        {/* Overview */}
        <div className="grid gap-3 sm:grid-cols-3">
          <motion.article
            initial={
              reduceMotion
                ? false
                : {
                    opacity: 0,
                    y: 12,
                  }
            }
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              delay: 0.05,
            }}
            className="rounded-2xl border border-blue-100 bg-blue-50 p-4"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
              <KeyRound size={17} />
            </span>

            <p className="mb-0 mt-3 text-[9px] font-black italic uppercase tracking-wider text-blue-700">
              Keyword
            </p>

            <p className="mb-0 mt-1 break-all font-mono text-sm font-black italic tracking-wider text-black">
              {normalizedKeyword || "—"}
            </p>
          </motion.article>

          <motion.article
            initial={
              reduceMotion
                ? false
                : {
                    opacity: 0,
                    y: 12,
                  }
            }
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              delay: 0.13,
            }}
            className="rounded-2xl border border-amber-100 bg-amber-50 p-4"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500 text-white">
              <LockKeyhole size={17} />
            </span>

            <p className="mb-0 mt-3 text-[9px] font-black italic uppercase tracking-wider text-amber-700">
              {inputLabel}
            </p>

            <p className="mb-0 mt-1 break-all font-mono text-sm font-black italic tracking-wider text-black">
              {normalizedInput || "—"}
            </p>
          </motion.article>

          <motion.article
            initial={
              reduceMotion
                ? false
                : {
                    opacity: 0,
                    y: 12,
                  }
            }
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              delay: 0.21,
            }}
            className="rounded-2xl border border-violet-100 bg-violet-50 p-4"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600 text-white">
              <Sparkles size={17} />
            </span>

            <p className="mb-0 mt-3 text-[9px] font-black italic uppercase tracking-wider text-violet-700">
              Total Pairs
            </p>

            <p className="mb-0 mt-1 text-2xl font-black italic text-black">
              {transformedPairs.length}
            </p>
          </motion.article>
        </div>

        {/* Pair combination */}
        <div className="mt-5 rounded-[22px] border border-slate-200 bg-slate-50 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="mb-0 text-[10px] font-black italic uppercase tracking-[0.16em] text-blue-700">
                Pair Combination
              </p>

              <h3 className="mb-0 mt-1 text-lg font-black italic text-black">
                Join the Output Pairs
              </h3>
            </div>

            <span className="rounded-xl bg-white px-3 py-2 text-[10px] font-black italic text-slate-600 shadow-sm">
              Left to Right
            </span>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {transformedPairs.map(
              (
                pair,
                index
              ) => (
                <motion.div
                  key={`${pair.output}-${index}`}
                  initial={
                    reduceMotion
                      ? false
                      : {
                          opacity: 0,
                          y: -24,
                          scale: 0.88,
                        }
                  }
                  animate={{
                    opacity: 1,
                    y: 0,
                    scale: 1,
                  }}
                  transition={{
                    delay:
                      reduceMotion
                        ? 0
                        : index *
                          0.12,

                    duration: 0.38,

                    ease: [
                      0.22,
                      1,
                      0.36,
                      1,
                    ],
                  }}
                  className="relative rounded-xl border border-blue-100 bg-white px-3 py-2.5 text-center shadow-sm"
                >
                  <span className="block text-[8px] font-black italic uppercase tracking-wider text-slate-400">
                    {pair.input}
                  </span>

                  <span className="mt-1 block font-mono text-lg font-black italic tracking-widest text-blue-700">
                    {pair.output}
                  </span>

                  <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-950 px-1 text-[8px] font-black text-white">
                    {index + 1}
                  </span>
                </motion.div>
              )
            )}
          </div>

          {transformedPairs.length === 0 && (
            <p className="mb-0 mt-4 text-sm font-black italic text-slate-500">
              No transformed pairs are available.
            </p>
          )}
        </div>

        {/* Final result */}
        <motion.div
          initial={
            reduceMotion
              ? false
              : {
                  opacity: 0,
                  y: 18,
                  scale: 0.985,
                }
          }
          animate={{
            opacity: 1,
            y: 0,
            scale: 1,
          }}
          transition={{
            delay:
              reduceMotion
                ? 0
                : transformedPairs.length *
                    0.12 +
                  0.15,

            duration: 0.45,
          }}
          className="mt-5 overflow-hidden rounded-[24px] bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 text-white shadow-lg"
        >
          <div className="border-b border-white/10 px-4 py-4 sm:px-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="mb-0 text-[10px] font-black italic uppercase tracking-[0.18em] text-blue-300">
                  {outputLabel}
                </p>

                <p className="mb-0 mt-1 text-sm font-semibold text-slate-300">
                  Combined Playfair output
                </p>
              </div>

              <button
                type="button"
                onClick={copyResult}
                disabled={!normalizedOutput}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-white/10 px-3 text-[10px] font-black italic text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {copied ? (
                  <>
                    <ClipboardCheck size={15} />
                    Copied
                  </>
                ) : (
                  <>
                    <Clipboard size={15} />
                    Copy
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="px-4 py-6 text-center sm:px-6 sm:py-8">
            <motion.p
              initial={
                reduceMotion
                  ? false
                  : {
                      opacity: 0,
                      letterSpacing:
                        "0.02em",
                    }
              }
              animate={{
                opacity: 1,
                letterSpacing:
                  "0.18em",
              }}
              transition={{
                delay:
                  reduceMotion
                    ? 0
                    : 0.3,

                duration: 0.6,
              }}
              className="mb-0 break-all font-mono text-2xl font-black italic text-white sm:text-3xl lg:text-4xl"
            >
              {normalizedOutput || "—"}
            </motion.p>
          </div>
        </motion.div>

        {/* Probable plaintext */}
        {mode === "decrypt" &&
          probablePlaintext &&
          probablePlaintext !==
            finalOutput && (
            <motion.div
              initial={
                reduceMotion
                  ? false
                  : {
                      opacity: 0,
                      y: 10,
                    }
              }
              animate={{
                opacity: 1,
                y: 0,
              }}
              className="mt-4 rounded-2xl border border-violet-200 bg-violet-50 p-4"
            >
              <p className="mb-0 text-[10px] font-black italic uppercase tracking-wider text-violet-700">
                Probable Original Plaintext
              </p>

              <p className="mb-0 mt-2 break-all font-mono text-xl font-black italic tracking-widest text-black">
                {probablePlaintext}
              </p>

              <p className="mb-0 mt-2 text-xs font-semibold leading-5 text-slate-600">
                Filler removal is a probable
                interpretation because X or Q
                may also exist in the original
                message.
              </p>
            </motion.div>
          )}

        {/* Completion section */}
        <motion.div
          initial={
            reduceMotion
              ? false
              : {
                  opacity: 0,
                  y: 12,
                }
          }
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            delay: 0.35,
          }}
          className={`
            mt-5
            rounded-[22px]
            border
            p-4
            sm:p-5
            ${
              completed
                ? "border-green-200 bg-green-50"
                : "border-blue-100 bg-blue-50"
            }
          `}
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <span
                className={`
                  flex
                  h-11
                  w-11
                  shrink-0
                  items-center
                  justify-center
                  rounded-2xl
                  text-white
                  ${
                    completed
                      ? "bg-green-700"
                      : "bg-blue-600"
                  }
                `}
              >
                {completed ? (
                  <CheckCircle2 size={20} />
                ) : (
                  <ShieldCheck size={20} />
                )}
              </span>

              <div>
                <p className="mb-0 text-[10px] font-black italic uppercase tracking-wider text-slate-500">
                  Learning Status
                </p>

                <h3 className="mb-0 mt-1 text-lg font-black italic text-black">
                  {completed
                    ? lessonTitle
                    : "Ready to Complete"}
                </h3>

                <p className="mb-0 mt-1 max-w-xl text-xs font-semibold leading-5 text-slate-600 sm:text-sm">
                  {completed
                    ? "You have completed all four Playfair Cipher learning steps."
                    : "Review the final result and mark this lesson as completed."}
                </p>
              </div>
            </div>

            {completed ? (
              <span className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-green-700 px-5 text-xs font-black italic text-white shadow-sm">
                <CheckCircle2 size={16} />
                Completed
              </span>
            ) : (
              <button
                type="button"
                onClick={completeLesson}
                disabled={!normalizedOutput}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-green-700 px-5 text-xs font-black italic text-white shadow-md transition hover:-translate-y-0.5 hover:bg-green-800 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-40"
              >
                <CheckCircle2 size={16} />
                Mark as Completed
              </button>
            )}
          </div>
        </motion.div>

        {/* Completion checklist */}
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          {[
            "Matrix created",
            "Pairs prepared",
            "Rules applied",
          ].map(
            (
              item,
              index
            ) => (
              <motion.div
                key={item}
                initial={
                  reduceMotion
                    ? false
                    : {
                        opacity: 0,
                        y: 8,
                      }
                }
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                transition={{
                  delay:
                    reduceMotion
                      ? 0
                      : 0.45 +
                        index *
                          0.08,
                }}
                className="flex items-center gap-2 rounded-xl border border-green-100 bg-green-50 px-3 py-2.5"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-green-700 text-white">
                  <Check size={13} />
                </span>

                <span className="text-[11px] font-black italic text-black">
                  {item}
                </span>
              </motion.div>
            )
          )}
        </div>
      </div>
    </section>
  );
}
"use client";

import {
  Check,
  ListOrdered,
  MessageSquareText,
  Scissors,
  Sparkles,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

function normalizeMessage(value) {
  return String(value || "")
    .toUpperCase()
    .replace(/J/g, "I")
    .replace(/[^A-Z]/g, "");
}

function getMessageSource({
  plaintext,
  originalText,
  message,
}) {
  return (
    plaintext ??
    originalText ??
    message ??
    ""
  );
}

function getPairReason(pair) {
  if (!pair?.insertedFiller) {
    return "Two different letters form a normal pair.";
  }

  if (
    pair?.reason
      ?.toLowerCase()
      .includes("repeated")
  ) {
    return "The repeated letters were separated using a filler letter.";
  }

  return "A filler letter was added to complete the final pair.";
}

export default function EncryptStep2SplitPairs({
  plaintext,
  originalText,
  message,
  pairs = [],
}) {
  const reduceMotion =
    useReducedMotion();

  const sourceMessage =
    getMessageSource({
      plaintext,
      originalText,
      message,
    });

  const normalizedMessage =
    normalizeMessage(
      sourceMessage
    );

  const preparedMessage =
    pairs
      .map(
        (pair) =>
          `${pair.first}${pair.second}`
      )
      .join("");

  const fillerCount =
    pairs.filter(
      (pair) =>
        pair.insertedFiller
    ).length;

  return (
    <section
      id="playfair-step-2"
      className="overflow-hidden rounded-[26px] border border-slate-200 bg-white shadow-sm"
    >
      {/* Header */}
      <header className="border-b border-slate-100 px-4 py-4 sm:px-6 sm:py-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-xs font-black italic text-white shadow-sm">
                2
              </span>

              <span className="text-xs font-black italic uppercase tracking-[0.18em] text-blue-700">
                Step 2
              </span>
            </div>

            <h2 className="mb-0 mt-3 text-xl font-black italic text-black sm:text-2xl">
              Split the Message into Pairs
            </h2>

            <p className="mb-0 mt-2 max-w-2xl text-sm font-semibold leading-6 text-slate-600">
              Read the message from left to right and divide it into
              two-letter groups before applying the Playfair rules.
            </p>
          </div>

          <div className="w-fit rounded-2xl border border-blue-100 bg-blue-50 px-4 py-3">
            <p className="mb-1 flex items-center gap-1.5 text-[10px] font-black italic uppercase tracking-wider text-blue-700">
              <MessageSquareText size={13} />
              Plaintext
            </p>

            <p className="mb-0 max-w-[240px] break-all font-mono text-sm font-black italic tracking-[0.12em] text-black">
              {normalizedMessage || "—"}
            </p>
          </div>
        </div>
      </header>

      <div className="grid gap-6 p-4 sm:p-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(300px,0.9fr)] lg:items-start">
        {/* Left side */}
        <div className="min-w-0">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="mb-0 text-[10px] font-black italic uppercase tracking-[0.16em] text-slate-500">
                Pair Formation
              </p>

              <p className="mb-0 mt-1 text-sm font-black italic text-black">
                Characters are grouped from left to right
              </p>
            </div>

            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
              <ListOrdered size={19} />
            </span>
          </div>

          {/* Original message */}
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
            transition={{
              duration: 0.35,
            }}
            className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
          >
            <p className="mb-2 text-[10px] font-black italic uppercase tracking-wider text-slate-500">
              Original Message
            </p>

            <div className="flex flex-wrap gap-1.5">
              {normalizedMessage
                .split("")
                .map(
                  (
                    character,
                    index
                  ) => (
                    <motion.span
                      key={`${character}-${index}`}
                      initial={
                        reduceMotion
                          ? false
                          : {
                              opacity: 0,
                              y: -15,
                              scale: 0.75,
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
                              0.045,

                        duration: 0.3,
                      }}
                      className="flex h-9 min-w-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-2 font-mono text-sm font-black italic text-black shadow-sm"
                    >
                      {character}
                    </motion.span>
                  )
                )}
            </div>
          </motion.div>

          {/* Direction */}
          <motion.div
            initial={
              reduceMotion
                ? false
                : {
                    opacity: 0,
                  }
            }
            animate={{
              opacity: 1,
            }}
            transition={{
              delay:
                reduceMotion
                  ? 0
                  : 0.45,
            }}
            className="my-3 flex items-center gap-3"
          >
            <span className="h-px flex-1 bg-slate-200" />

            <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-[10px] font-black italic uppercase tracking-wider text-blue-700">
              <Scissors size={13} />
              Split into two letters
            </span>

            <span className="h-px flex-1 bg-slate-200" />
          </motion.div>

          {/* Pair cards */}
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {pairs.map(
              (
                pair,
                index
              ) => (
                <motion.article
                  key={`${pair.pair}-${index}`}
                  initial={
                    reduceMotion
                      ? false
                      : {
                          opacity: 0,
                          y: -35,
                          scale: 0.9,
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
                        : 0.55 +
                          index *
                            0.14,

                    duration: 0.42,

                    ease: [
                      0.22,
                      1,
                      0.36,
                      1,
                    ],
                  }}
                  className={`relative overflow-hidden rounded-2xl border p-4 ${
                    pair.insertedFiller
                      ? "border-amber-200 bg-amber-50"
                      : "border-blue-100 bg-blue-50/60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-black italic uppercase tracking-wider ${
                        pair.insertedFiller
                          ? "text-amber-700"
                          : "text-blue-700"
                      }`}
                    >
                      Pair {index + 1}
                    </span>

                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-lg text-[10px] font-black italic text-white ${
                        pair.insertedFiller
                          ? "bg-amber-600"
                          : "bg-blue-600"
                      }`}
                    >
                      {index + 1}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-center gap-2">
                    <motion.span
                      initial={
                        reduceMotion
                          ? false
                          : {
                              opacity: 0,
                              x: -18,
                            }
                      }
                      animate={{
                        opacity: 1,
                        x: 0,
                      }}
                      transition={{
                        delay:
                          reduceMotion
                            ? 0
                            : 0.7 +
                              index *
                                0.14,
                      }}
                      className="flex h-14 w-14 items-center justify-center rounded-xl bg-slate-950 font-mono text-xl font-black italic text-white shadow-sm"
                    >
                      {pair.first}
                    </motion.span>

                    <span className="text-lg font-black text-slate-300">
                      +
                    </span>

                    <motion.span
                      initial={
                        reduceMotion
                          ? false
                          : {
                              opacity: 0,
                              x: 18,
                            }
                      }
                      animate={{
                        opacity: 1,
                        x: 0,
                      }}
                      transition={{
                        delay:
                          reduceMotion
                            ? 0
                            : 0.78 +
                              index *
                                0.14,
                      }}
                      className={`relative flex h-14 w-14 items-center justify-center rounded-xl font-mono text-xl font-black italic shadow-sm ${
                        pair.insertedFiller
                          ? "bg-amber-500 text-white"
                          : "bg-blue-600 text-white"
                      }`}
                    >
                      {pair.second}

                      {pair.insertedFiller && (
                        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-slate-950 px-1 text-[8px] font-black text-white">
                          X
                        </span>
                      )}
                    </motion.span>
                  </div>

                  <p className="mb-0 mt-3 text-center font-mono text-lg font-black italic tracking-[0.18em] text-black">
                    {pair.first}
                    {pair.second}
                  </p>

                  <p className="mb-0 mt-2 text-center text-[10px] font-bold leading-4 text-slate-600">
                    {getPairReason(
                      pair
                    )}
                  </p>

                  {pair.insertedFiller && (
                    <div className="absolute bottom-0 left-0 h-1 w-full bg-amber-500" />
                  )}
                </motion.article>
              )
            )}
          </div>

          {/* Prepared message */}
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
            transition={{
              delay:
                reduceMotion
                  ? 0
                  : 0.65 +
                    pairs.length *
                      0.14,

              duration: 0.35,
            }}
            className="mt-4 rounded-2xl bg-slate-950 p-4 text-white"
          >
            <p className="mb-2 text-[10px] font-black italic uppercase tracking-wider text-blue-300">
              Prepared Message
            </p>

            <p className="mb-0 break-all font-mono text-lg font-black italic tracking-[0.18em] sm:text-xl">
              {preparedMessage || "—"}
            </p>
          </motion.div>
        </div>

        {/* Right side instructions */}
        <motion.aside
          initial={
            reduceMotion
              ? false
              : {
                  opacity: 0,
                  x: 18,
                }
          }
          animate={{
            opacity: 1,
            x: 0,
          }}
          transition={{
            delay: 0.2,
            duration: 0.4,
          }}
          className="rounded-[22px] border border-slate-200 bg-slate-50 p-4 sm:p-5"
        >
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Sparkles size={17} />
            </span>

            <div>
              <p className="mb-0 text-[10px] font-black italic uppercase tracking-[0.18em] text-blue-700">
                Pair Instructions
              </p>

              <h3 className="mb-0 mt-0.5 text-lg font-black italic text-black">
                How to Split the Message
              </h3>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {[
              {
                number: 1,
                title:
                  "Read from left to right",
                text:
                  "Start from the first plaintext character and process the message in order.",
              },
              {
                number: 2,
                title:
                  "Create two-letter groups",
                text:
                  "Place two different letters together to form each Playfair pair.",
              },
              {
                number: 3,
                title:
                  "Separate repeated letters",
                text:
                  "If both letters in a pair are the same, insert X between them and pair the repeated letter again.",
              },
              {
                number: 4,
                title:
                  "Complete the final pair",
                text:
                  "If one letter remains at the end, add X as a filler. Q may be used when X itself repeats.",
              },
            ].map(
              (
                instruction,
                index
              ) => (
                <motion.article
                  key={
                    instruction.number
                  }
                  initial={
                    reduceMotion
                      ? false
                      : {
                          opacity: 0,
                          x: 16,
                        }
                  }
                  animate={{
                    opacity: 1,
                    x: 0,
                  }}
                  transition={{
                    delay:
                      reduceMotion
                        ? 0
                        : 0.38 +
                          index *
                            0.12,

                    duration: 0.34,
                  }}
                  className="flex gap-3 rounded-2xl border border-blue-100 bg-white p-3.5"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-xs font-black italic text-white">
                    {
                      instruction.number
                    }
                  </span>

                  <div>
                    <h4 className="mb-1 text-sm font-black italic text-black">
                      {
                        instruction.title
                      }
                    </h4>

                    <p className="mb-0 text-xs font-semibold leading-5 text-slate-600 sm:text-sm sm:leading-6">
                      {instruction.text}
                    </p>
                  </div>
                </motion.article>
              )
            )}
          </div>

          <div className="mt-4 rounded-2xl bg-slate-950 p-4 text-white">
            <p className="mb-2 text-[10px] font-black italic uppercase tracking-wider text-blue-300">
              Pair Rules
            </p>

            <div className="space-y-2">
              <p className="mb-0 flex items-center gap-2 text-xs font-bold italic sm:text-sm">
                <Check
                  size={14}
                  className="shrink-0 text-blue-300"
                />

                Every pair contains two letters.
              </p>

              <p className="mb-0 flex items-center gap-2 text-xs font-bold italic sm:text-sm">
                <Check
                  size={14}
                  className="shrink-0 text-blue-300"
                />

                Repeated letters are separated.
              </p>

              <p className="mb-0 flex items-center gap-2 text-xs font-bold italic sm:text-sm">
                <Check
                  size={14}
                  className="shrink-0 text-blue-300"
                />

                An incomplete final pair receives a filler.
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-blue-100 bg-blue-50 p-3 text-center">
              <p className="mb-0 text-[9px] font-black italic uppercase tracking-wider text-blue-700">
                Total Pairs
              </p>

              <p className="mb-0 mt-1 text-2xl font-black italic text-black">
                {pairs.length}
              </p>
            </div>

            <div className="rounded-2xl border border-amber-100 bg-amber-50 p-3 text-center">
              <p className="mb-0 text-[9px] font-black italic uppercase tracking-wider text-amber-700">
                Fillers Added
              </p>

              <p className="mb-0 mt-1 text-2xl font-black italic text-black">
                {fillerCount}
              </p>
            </div>
          </div>
        </motion.aside>
      </div>
    </section>
  );
}
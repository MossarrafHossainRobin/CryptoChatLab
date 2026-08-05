"use client";

import {
  Check,
  Grid3X3,
  KeyRound,
  Sparkles,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

function normalizeKeyword(value) {
  return String(value || "")
    .toUpperCase()
    .replace(/J/g, "I")
    .replace(/[^A-Z]/g, "");
}

function getUniqueKeywordLetters(keyword) {
  const uniqueLetters = [];
  const usedLetters = new Set();

  for (
    const character of normalizeKeyword(
      keyword
    )
  ) {
    if (!usedLetters.has(character)) {
      usedLetters.add(character);
      uniqueLetters.push(character);
    }
  }

  return uniqueLetters;
}

export default function EncryptStep1CreateMatrix({
  keyword,
  matrix,
}) {
  const reduceMotion =
    useReducedMotion();

  const cleanKeyword =
    normalizeKeyword(keyword);

  const uniqueKeywordLetters =
    getUniqueKeywordLetters(keyword);

  const keywordLetterSet =
    new Set(uniqueKeywordLetters);

  const flattenedMatrix =
    matrix.flatMap(
      (row, rowIndex) =>
        row.map(
          (
            character,
            columnIndex
          ) => ({
            character,
            rowIndex,
            columnIndex,
            cellIndex:
              rowIndex * 5 +
              columnIndex,
          })
        )
    );

  return (
    <section
      id="playfair-step-1"
      className="overflow-hidden rounded-[26px] border border-slate-200 bg-white shadow-sm"
    >
      {/* Header */}
      <header className="border-b border-slate-100 px-4 py-4 sm:px-6 sm:py-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-xs font-black italic text-white shadow-sm">
                1
              </span>

              <span className="text-xs font-black italic uppercase tracking-[0.18em] text-blue-700">
                Step 1
              </span>
            </div>

            <h2 className="mb-0 mt-3 text-xl font-black italic text-black sm:text-2xl">
              Create the 5×5 Matrix
            </h2>

            <p className="mb-0 mt-2 max-w-2xl text-sm font-semibold leading-6 text-slate-600">
              Watch each character fall
              into its correct position as
              the Playfair matrix is created.
            </p>
          </div>

          <div className="w-fit rounded-2xl border border-blue-100 bg-blue-50 px-4 py-3">
            <p className="mb-1 flex items-center gap-1.5 text-[10px] font-black italic uppercase tracking-wider text-blue-700">
              <KeyRound size={13} />
              Keyword
            </p>

            <p className="mb-0 font-mono text-sm font-black italic tracking-[0.12em] text-black sm:text-base">
              {cleanKeyword || "—"}
            </p>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="grid gap-6 p-4 sm:p-6 lg:grid-cols-[minmax(290px,0.88fr)_minmax(0,1.12fr)] lg:items-start">
        {/* Left: Animated matrix */}
        <div className="min-w-0">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="mb-0 text-[10px] font-black italic uppercase tracking-[0.16em] text-slate-500">
                Generated Matrix
              </p>

              <p className="mb-0 mt-1 text-sm font-black italic text-black">
                Characters are placed one
                by one
              </p>
            </div>

            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
              <Grid3X3 size={19} />
            </span>
          </div>

          <motion.div
            initial={
              reduceMotion
                ? false
                : {
                    opacity: 0,
                    scale: 0.97,
                  }
            }
            animate={{
              opacity: 1,
              scale: 1,
            }}
            transition={{
              duration: 0.35,
            }}
            className="mx-auto w-fit max-w-full rounded-[22px] bg-slate-950 p-2 shadow-xl lg:mx-0"
          >
            <div className="grid grid-cols-5 gap-1 sm:gap-1.5">
              {flattenedMatrix.map(
                ({
                  character,
                  rowIndex,
                  columnIndex,
                  cellIndex,
                }) => {
                  const isKeywordLetter =
                    keywordLetterSet.has(
                      character
                    );

                  const isCombinedCell =
                    character === "I";

                  return (
                    <motion.div
                      key={`${cleanKeyword}-${rowIndex}-${columnIndex}-${character}`}
                      initial={
                        reduceMotion
                          ? false
                          : {
                              opacity: 0,
                              y: -90,
                              scale: 0.72,
                              rotate:
                                cellIndex %
                                  2 ===
                                0
                                  ? -7
                                  : 7,
                            }
                      }
                      animate={{
                        opacity: 1,
                        y: 0,
                        scale: 1,
                        rotate: 0,
                      }}
                      transition={{
                        delay:
                          reduceMotion
                            ? 0
                            : cellIndex *
                              0.085,

                        duration:
                          reduceMotion
                            ? 0
                            : 0.48,

                        ease: [
                          0.22,
                          1,
                          0.36,
                          1,
                        ],
                      }}
                      className={`
                        relative
                        flex
                        h-[48px]
                        w-[48px]
                        items-center
                        justify-center
                        rounded-[10px]
                        border
                        font-mono
                        text-base
                        font-black
                        shadow-sm
                        sm:h-[58px]
                        sm:w-[58px]
                        sm:rounded-xl
                        sm:text-lg
                        ${
                          isKeywordLetter
                            ? "border-blue-400 bg-blue-600 text-white"
                            : "border-slate-200 bg-white text-slate-950"
                        }
                        ${
                          isCombinedCell
                            ? "italic"
                            : ""
                        }
                      `}
                    >
                      <motion.span
                        initial={
                          reduceMotion
                            ? false
                            : {
                                opacity: 0,
                                scale: 0.5,
                              }
                        }
                        animate={{
                          opacity: 1,
                          scale: 1,
                        }}
                        transition={{
                          delay:
                            reduceMotion
                              ? 0
                              : cellIndex *
                                  0.085 +
                                0.2,

                          duration: 0.25,
                        }}
                      >
                        {isCombinedCell
                          ? "I/J"
                          : character}
                      </motion.span>

                      {isKeywordLetter && (
                        <motion.span
                          initial={
                            reduceMotion
                              ? false
                              : {
                                  opacity: 0,
                                  scale: 0,
                                }
                          }
                          animate={{
                            opacity: 1,
                            scale: 1,
                          }}
                          transition={{
                            delay:
                              reduceMotion
                                ? 0
                                : cellIndex *
                                    0.085 +
                                  0.34,

                            duration:
                              0.2,
                          }}
                          className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-white/90"
                        />
                      )}
                    </motion.div>
                  );
                }
              )}
            </div>
          </motion.div>

          {/* Legend */}
          <motion.div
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
                  : 2.2,

              duration: 0.35,
            }}
            className="mt-4 flex flex-wrap gap-2"
          >
            <div className="inline-flex items-center gap-2 rounded-xl bg-blue-50 px-3 py-2">
              <span className="h-3 w-3 rounded bg-blue-600" />

              <span className="text-[11px] font-black italic text-black">
                Keyword letters
              </span>
            </div>

            <div className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2">
              <span className="h-3 w-3 rounded border border-slate-300 bg-white" />

              <span className="text-[11px] font-black italic text-black">
                Remaining letters
              </span>
            </div>
          </motion.div>

          {/* Unique sequence */}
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
                  : 2.32,

              duration: 0.35,
            }}
            className="mt-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5"
          >
            <p className="mb-2 text-[10px] font-black italic uppercase tracking-wider text-slate-500">
              Unique Keyword Sequence
            </p>

            <div className="flex flex-wrap gap-1.5">
              {uniqueKeywordLetters.length >
              0 ? (
                uniqueKeywordLetters.map(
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
                              y: -10,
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
                            : 2.4 +
                              index *
                                0.05,
                      }}
                      className="flex h-8 min-w-8 items-center justify-center rounded-lg bg-blue-600 px-2 font-mono text-xs font-black italic text-white"
                    >
                      {character === "I"
                        ? "I/J"
                        : character}
                    </motion.span>
                  )
                )
              ) : (
                <span className="text-xs font-bold italic text-slate-500">
                  Enter a keyword to
                  generate the sequence.
                </span>
              )}
            </div>
          </motion.div>
        </div>

        {/* Right: Instructions */}
        <motion.div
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
                : 0.25,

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
                Matrix Instructions
              </p>

              <h3 className="mb-0 mt-0.5 text-lg font-black italic text-black">
                How the Matrix Is Built
              </h3>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {[
              {
                number: 1,
                title:
                  "Write the keyword first",
                text:
                  "Place the keyword letters from left to right and top to bottom.",
              },
              {
                number: 2,
                title:
                  "Remove repeated letters",
                text:
                  "Keep only the first occurrence of each keyword letter.",
              },
              {
                number: 3,
                title:
                  "Add unused alphabet letters",
                text:
                  "Fill the remaining cells using letters that are not already in the matrix.",
              },
              {
                number: 4,
                title:
                  "Combine I and J",
                text:
                  "I and J share the same cell because the matrix has only 25 positions.",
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
                        : 0.45 +
                          index *
                            0.12,

                    duration: 0.35,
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

          {/* Summary */}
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
                  : 1.05,

              duration: 0.35,
            }}
            className="mt-4 rounded-2xl bg-slate-950 p-4 text-white"
          >
            <p className="mb-2 text-[10px] font-black italic uppercase tracking-wider text-blue-300">
              Matrix Rules
            </p>

            <div className="space-y-2">
              <p className="mb-0 flex items-center gap-2 text-xs font-bold italic sm:text-sm">
                <Check
                  size={14}
                  className="shrink-0 text-blue-300"
                />

                Keyword letters are placed
                first.
              </p>

              <p className="mb-0 flex items-center gap-2 text-xs font-bold italic sm:text-sm">
                <Check
                  size={14}
                  className="shrink-0 text-blue-300"
                />

                Duplicate letters are
                removed.
              </p>

              <p className="mb-0 flex items-center gap-2 text-xs font-bold italic sm:text-sm">
                <Check
                  size={14}
                  className="shrink-0 text-blue-300"
                />

                Remaining letters complete
                the matrix.
              </p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
"use client";

import {
  ArrowDown,
  ArrowRight,
  Check,
  Grid3X3,
  MoveRight,
  RectangleHorizontal,
  Rows3,
  Sparkles,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

function getRuleStyles(rule) {
  if (rule === "same-row") {
    return {
      badge:
        "border-cyan-200 bg-cyan-50 text-cyan-700",
      accent: "bg-cyan-600",
      softBackground: "bg-cyan-50/60",
      iconBackground: "bg-cyan-600",
      outputBackground: "bg-cyan-600",
      title: "Same Row Rule",
      direction: "Move one position right",
      Icon: Rows3,
    };
  }

  if (rule === "same-column") {
    return {
      badge:
        "border-violet-200 bg-violet-50 text-violet-700",
      accent: "bg-violet-600",
      softBackground: "bg-violet-50/60",
      iconBackground: "bg-violet-600",
      outputBackground: "bg-violet-600",
      title: "Same Column Rule",
      direction: "Move one position down",
      Icon: ArrowDown,
    };
  }

  return {
    badge:
      "border-green-200 bg-green-50 text-green-700",
    accent: "bg-green-600",
    softBackground: "bg-green-50/60",
    iconBackground: "bg-green-600",
    outputBackground: "bg-green-600",
    title: "Rectangle Rule",
    direction: "Keep rows and exchange columns",
    Icon: RectangleHorizontal,
  };
}

function MatrixPreview({
  matrix,
  currentPair,
  pairIndex,
}) {
  const reduceMotion =
    useReducedMotion();

  const firstInput =
    currentPair.first;

  const secondInput =
    currentPair.second;

  const firstOutput =
    currentPair.outputLetters?.first;

  const secondOutput =
    currentPair.outputLetters?.second;

  const firstPosition =
    currentPair.positions?.first;

  const secondPosition =
    currentPair.positions?.second;

  const isRectangle =
    currentPair.rule === "rectangle";

  function getCellState(
    character,
    rowIndex,
    columnIndex
  ) {
    const isFirstInput =
      character === firstInput &&
      rowIndex ===
        firstPosition?.row &&
      columnIndex ===
        firstPosition?.column;

    const isSecondInput =
      character === secondInput &&
      rowIndex ===
        secondPosition?.row &&
      columnIndex ===
        secondPosition?.column;

    const isFirstOutput =
      character === firstOutput &&
      !isFirstInput &&
      !isSecondInput;

    const isSecondOutput =
      character === secondOutput &&
      !isFirstInput &&
      !isSecondInput;

    const isInput =
      isFirstInput ||
      isSecondInput;

    const isOutput =
      isFirstOutput ||
      isSecondOutput;

    const isRectangleCell =
      isRectangle &&
      (
        (
          rowIndex ===
            firstPosition?.row &&
          columnIndex ===
            secondPosition?.column
        ) ||
        (
          rowIndex ===
            secondPosition?.row &&
          columnIndex ===
            firstPosition?.column
        )
      );

    return {
      isInput,
      isOutput,
      isRectangleCell,
    };
  }

  return (
    <div className="w-fit rounded-[20px] bg-slate-950 p-2 shadow-lg">
      <div className="grid grid-cols-5 gap-1">
        {matrix.flatMap(
          (row, rowIndex) =>
            row.map(
              (
                character,
                columnIndex
              ) => {
                const {
                  isInput,
                  isOutput,
                  isRectangleCell,
                } = getCellState(
                  character,
                  rowIndex,
                  columnIndex
                );

                return (
                  <motion.div
                    key={`${pairIndex}-${rowIndex}-${columnIndex}-${character}`}
                    initial={
                      reduceMotion
                        ? false
                        : {
                            opacity: 0,
                            scale: 0.82,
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
                          : (
                              rowIndex *
                                5 +
                              columnIndex
                            ) *
                              0.018,

                      duration: 0.22,
                    }}
                    className={`
                      relative
                      flex
                      h-10
                      w-10
                      items-center
                      justify-center
                      rounded-lg
                      border
                      font-mono
                      text-xs
                      font-black
                      transition
                      sm:h-11
                      sm:w-11
                      ${
                        isInput
                          ? "border-amber-300 bg-amber-400 text-amber-950 shadow-sm"
                          : isOutput ||
                              isRectangleCell
                            ? "border-blue-300 bg-blue-600 text-white shadow-sm"
                            : "border-slate-200 bg-white text-slate-700"
                      }
                    `}
                  >
                    {character === "I"
                      ? "I/J"
                      : character}

                    {isInput && (
                      <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full border border-white bg-slate-950 px-1 text-[7px] font-black text-white">
                        IN
                      </span>
                    )}

                    {(isOutput ||
                      isRectangleCell) &&
                      !isInput && (
                        <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full border border-white bg-blue-950 px-1 text-[7px] font-black text-white">
                          OUT
                        </span>
                      )}
                  </motion.div>
                );
              }
            )
        )}
      </div>
    </div>
  );
}

function PairRuleCard({
  pair,
  index,
  matrix,
}) {
  const reduceMotion =
    useReducedMotion();

  const styles =
    getRuleStyles(pair.rule);

  const RuleIcon =
    styles.Icon;

  return (
    <motion.article
      initial={
        reduceMotion
          ? false
          : {
              opacity: 0,
              y: 22,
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
            : index * 0.12,

        duration: 0.42,

        ease: [
          0.22,
          1,
          0.36,
          1,
        ],
      }}
      className={`overflow-hidden rounded-[22px] border border-slate-200 bg-white shadow-sm`}
    >
      <div
        className={`h-1.5 w-full ${styles.accent}`}
      />

      <div className="p-4 sm:p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-black italic text-white ${styles.iconBackground}`}
            >
              {index + 1}
            </span>

            <div>
              <p className="mb-0 text-[10px] font-black italic uppercase tracking-[0.16em] text-slate-400">
                Pair {index + 1}
              </p>

              <div className="mt-1 flex items-center gap-2">
                <span className="rounded-lg bg-amber-100 px-2.5 py-1 font-mono text-base font-black italic tracking-wider text-amber-900">
                  {pair.input}
                </span>

                <MoveRight
                  size={17}
                  className="text-slate-400"
                />

                <span
                  className={`rounded-lg px-2.5 py-1 font-mono text-base font-black italic tracking-wider text-white ${styles.outputBackground}`}
                >
                  {pair.output}
                </span>
              </div>
            </div>
          </div>

          <span
            className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-black italic uppercase tracking-wider ${styles.badge}`}
          >
            <RuleIcon size={13} />

            {pair.ruleTitle}
          </span>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-center">
          <div className="mx-auto lg:mx-0">
            <MatrixPreview
              matrix={matrix}
              currentPair={pair}
              pairIndex={index}
            />

            <div className="mt-3 flex flex-wrap justify-center gap-2 lg:justify-start">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1.5 text-[9px] font-black italic uppercase tracking-wider text-amber-800">
                <span className="h-2.5 w-2.5 rounded bg-amber-400" />
                Input
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1.5 text-[9px] font-black italic uppercase tracking-wider text-blue-800">
                <span className="h-2.5 w-2.5 rounded bg-blue-600" />
                Output
              </span>
            </div>
          </div>

          <div className="min-w-0">
            <div
              className={`rounded-2xl border border-slate-100 p-4 ${styles.softBackground}`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white ${styles.iconBackground}`}
                >
                  <RuleIcon size={17} />
                </span>

                <div>
                  <p className="mb-0 text-[10px] font-black italic uppercase tracking-wider text-slate-500">
                    Applied Rule
                  </p>

                  <h4 className="mb-0 mt-1 text-base font-black italic text-black">
                    {styles.title}
                  </h4>

                  <p className="mb-0 mt-1 text-sm font-semibold leading-6 text-slate-600">
                    {pair.explanation}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-amber-100 bg-amber-50 p-3.5">
                <p className="mb-0 text-[9px] font-black italic uppercase tracking-wider text-amber-700">
                  First Character
                </p>

                <p className="mb-0 mt-1 font-mono text-sm font-black italic text-black">
                  {pair.first}
                </p>

                <p className="mb-0 mt-1 text-[11px] font-bold text-slate-600">
                  Row{" "}
                  {pair.positions.first.row +
                    1}
                  , Column{" "}
                  {pair.positions.first
                    .column + 1}
                </p>
              </div>

              <div className="rounded-2xl border border-amber-100 bg-amber-50 p-3.5">
                <p className="mb-0 text-[9px] font-black italic uppercase tracking-wider text-amber-700">
                  Second Character
                </p>

                <p className="mb-0 mt-1 font-mono text-sm font-black italic text-black">
                  {pair.second}
                </p>

                <p className="mb-0 mt-1 text-[11px] font-bold text-slate-600">
                  Row{" "}
                  {pair.positions.second.row +
                    1}
                  , Column{" "}
                  {pair.positions.second
                    .column + 1}
                </p>
              </div>
            </div>

            <div className="mt-3 flex items-center gap-3 rounded-2xl bg-slate-950 p-3.5 text-white">
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${styles.iconBackground}`}
              >
                <ArrowRight size={17} />
              </span>

              <div>
                <p className="mb-0 text-[9px] font-black italic uppercase tracking-wider text-blue-300">
                  Movement
                </p>

                <p className="mb-0 mt-1 text-sm font-black italic">
                  {styles.direction}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export default function EncryptStep3ApplyRules({
  mode = "encrypt",
  matrix = [],
  transformedPairs = [],
}) {
  const reduceMotion =
    useReducedMotion();

  const sameRowCount =
    transformedPairs.filter(
      (pair) =>
        pair.rule === "same-row"
    ).length;

  const sameColumnCount =
    transformedPairs.filter(
      (pair) =>
        pair.rule ===
        "same-column"
    ).length;

  const rectangleCount =
    transformedPairs.filter(
      (pair) =>
        pair.rule === "rectangle"
    ).length;

  return (
    <section
      id="playfair-step-3"
      className="overflow-hidden rounded-[26px] border border-slate-200 bg-white shadow-sm"
    >
      {/* Header */}
      <header className="border-b border-slate-100 px-4 py-4 sm:px-6 sm:py-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-xs font-black italic text-white shadow-sm">
                3
              </span>

              <span className="text-xs font-black italic uppercase tracking-[0.18em] text-blue-700">
                Step 3
              </span>
            </div>

            <h2 className="mb-0 mt-3 text-xl font-black italic text-black sm:text-2xl">
              Find Each Pair in the Matrix
            </h2>

            <p className="mb-0 mt-2 max-w-2xl text-sm font-semibold leading-6 text-slate-600">
              Locate both characters,
              identify their relationship
              and apply the correct
              Playfair transformation rule.
            </p>
          </div>

          <div className="w-fit rounded-2xl border border-blue-100 bg-blue-50 px-4 py-3">
            <p className="mb-1 flex items-center gap-1.5 text-[10px] font-black italic uppercase tracking-wider text-blue-700">
              <Grid3X3 size={13} />
              Total Pairs
            </p>

            <p className="mb-0 text-2xl font-black italic text-black">
              {transformedPairs.length}
            </p>
          </div>
        </div>
      </header>

      <div className="p-4 sm:p-6">
        {/* Rule instructions */}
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
            duration: 0.35,
          }}
          className="rounded-[22px] border border-slate-200 bg-slate-50 p-4"
        >
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Sparkles size={17} />
            </span>

            <div>
              <p className="mb-0 text-[10px] font-black italic uppercase tracking-[0.18em] text-blue-700">
                Rule Instructions
              </p>

              <h3 className="mb-0 mt-0.5 text-lg font-black italic text-black">
                Select the Correct Rule
              </h3>
            </div>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-3">
            <motion.article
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
                delay: 0.12,
              }}
              className="rounded-2xl border border-cyan-100 bg-white p-4"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-600 text-white">
                <Rows3 size={17} />
              </span>

              <h4 className="mb-0 mt-3 text-sm font-black italic text-black">
                Same Row
              </h4>

              <p className="mb-0 mt-1 text-xs font-semibold leading-5 text-slate-600">
                Move each character one
                cell to the right and wrap
                around when necessary.
              </p>
            </motion.article>

            <motion.article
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
                delay: 0.22,
              }}
              className="rounded-2xl border border-violet-100 bg-white p-4"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600 text-white">
                <ArrowDown size={17} />
              </span>

              <h4 className="mb-0 mt-3 text-sm font-black italic text-black">
                Same Column
              </h4>

              <p className="mb-0 mt-1 text-xs font-semibold leading-5 text-slate-600">
                Move each character one
                cell downward and wrap
                around from bottom to top.
              </p>
            </motion.article>

            <motion.article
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
                delay: 0.32,
              }}
              className="rounded-2xl border border-green-100 bg-white p-4"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-600 text-white">
                <RectangleHorizontal size={17} />
              </span>

              <h4 className="mb-0 mt-3 text-sm font-black italic text-black">
                Rectangle Rule
              </h4>

              <p className="mb-0 mt-1 text-xs font-semibold leading-5 text-slate-600">
                Keep each character in its
                row and move it to the
                other character&apos;s
                column.
              </p>
            </motion.article>
          </div>
        </motion.div>

        {/* Rule summary */}
        <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
          <div className="rounded-2xl border border-cyan-100 bg-cyan-50 p-3 text-center">
            <p className="mb-0 text-[9px] font-black italic uppercase tracking-wider text-cyan-700">
              Same Row
            </p>

            <p className="mb-0 mt-1 text-xl font-black italic text-black">
              {sameRowCount}
            </p>
          </div>

          <div className="rounded-2xl border border-violet-100 bg-violet-50 p-3 text-center">
            <p className="mb-0 text-[9px] font-black italic uppercase tracking-wider text-violet-700">
              Same Column
            </p>

            <p className="mb-0 mt-1 text-xl font-black italic text-black">
              {sameColumnCount}
            </p>
          </div>

          <div className="rounded-2xl border border-green-100 bg-green-50 p-3 text-center">
            <p className="mb-0 text-[9px] font-black italic uppercase tracking-wider text-green-700">
              Rectangle
            </p>

            <p className="mb-0 mt-1 text-xl font-black italic text-black">
              {rectangleCount}
            </p>
          </div>
        </div>

        {/* Pair calculations */}
        <div className="mt-5 space-y-4">
          {transformedPairs.map(
            (pair, index) => (
              <PairRuleCard
                key={`${pair.input}-${index}`}
                pair={pair}
                index={index}
                matrix={matrix}
              />
            )
          )}
        </div>

        {transformedPairs.length ===
          0 && (
          <div className="mt-5 flex min-h-48 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
            <p className="mb-0 text-sm font-black italic text-slate-500">
              No prepared pairs are
              available.
            </p>
          </div>
        )}

        <div className="mt-5 rounded-2xl bg-slate-950 p-4 text-white">
          <p className="mb-2 text-[10px] font-black italic uppercase tracking-wider text-blue-300">
            Step Summary
          </p>

          <div className="grid gap-2 sm:grid-cols-3">
            <p className="mb-0 flex items-center gap-2 text-xs font-bold italic sm:text-sm">
              <Check
                size={14}
                className="shrink-0 text-blue-300"
              />
              Locate both letters.
            </p>

            <p className="mb-0 flex items-center gap-2 text-xs font-bold italic sm:text-sm">
              <Check
                size={14}
                className="shrink-0 text-blue-300"
              />
              Identify the rule.
            </p>

            <p className="mb-0 flex items-center gap-2 text-xs font-bold italic sm:text-sm">
              <Check
                size={14}
                className="shrink-0 text-blue-300"
              />
              Calculate the output pair.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
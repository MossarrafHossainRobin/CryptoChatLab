"use client";

import {
  AnimatePresence,
  motion,
} from "framer-motion";

import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Circle,
  Grid3X3,
  ListOrdered,
  RectangleHorizontal,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import EncryptStep1CreateMatrix from "./encryption/EncryptStep1CreateMatrix";
import EncryptStep2SplitPairs from "./encryption/EncryptStep2SplitPairs";
import EncryptStep3ApplyRules from "./encryption/EncryptStep3ApplyRules";
import EncryptStep4Ciphertext from "./encryption/EncryptStep4Ciphertext";

import DecryptStep1CreateMatrix from "./decryption/DecryptStep1CreateMatrix";
import DecryptStep2SplitPairs from "./decryption/DecryptStep2SplitPairs";
import DecryptStep3ApplyRules from "./decryption/DecryptStep3ApplyRules";
import DecryptStep4Plaintext from "./decryption/DecryptStep4Plaintext";

import {
  createPlayfairMatrix,
  createPositionMap,
  normalizeLetters,
  prepareCiphertextPairs,
  preparePlaintextPairs,
  removeProbableFillers,
  transformPair,
} from "../lib/playfairLogic";

const STORAGE_KEY =
  "cryptochat-playfair-progress-v3";

const TOTAL_STEPS = 4;

const KEYWORD_EXAMPLES = [
  "SIMPLE",
  "MONARCHY",
  "SECURITY",
  "KEYWORD",
];

const MESSAGE_EXAMPLES = [
  "BALLOON",
  "HELLO",
  "CRYPTOGRAPHY",
  "INFORMATION",
];

const STEP_INFORMATION = [
  {
    number: 1,
    title: "Create Matrix",
    shortTitle: "Matrix",
    description:
      "Build the 5×5 Playfair key matrix.",
    icon: Grid3X3,
  },
  {
    number: 2,
    title: "Create Letter Pairs",
    shortTitle: "Pairs",
    description:
      "Prepare the message and divide it into pairs.",
    icon: ListOrdered,
  },
  {
    number: 3,
    title: "Apply Playfair Rules",
    shortTitle: "Rules",
    description:
      "Identify same row, same column or rectangle.",
    icon: RectangleHorizontal,
  },
  {
    number: 4,
    title: "Generate Final Result",
    shortTitle: "Result",
    description:
      "Combine every transformed pair.",
    icon: ShieldCheck,
  },
];

const animationVariants = {
  enter: {
    opacity: 0,
    y: 18,
    scale: 0.985,
  },

  center: {
    opacity: 1,
    y: 0,
    scale: 1,
  },

  exit: {
    opacity: 0,
    y: -12,
    scale: 0.99,
  },
};

function getFriendlyModeName(mode) {
  return mode === "decrypt"
    ? "Decryption"
    : "Encryption";
}

export default function Question() {
  const [mode, setMode] =
    useState("encrypt");

  const [keyword, setKeyword] =
    useState("");

  const [message, setMessage] =
    useState("");

  const [
    lessonStarted,
    setLessonStarted,
  ] = useState(false);

  const [
    currentStep,
    setCurrentStep,
  ] = useState(1);

  const [
    completedStep,
    setCompletedStep,
  ] = useState(0);

  const [
    validationError,
    setValidationError,
  ] = useState("");

  const [
    storageReady,
    setStorageReady,
  ] = useState(false);

  useEffect(() => {
    try {
      const savedValue =
        window.localStorage.getItem(
          STORAGE_KEY
        );

      if (savedValue) {
        const savedState =
          JSON.parse(savedValue);

        setMode(
          savedState?.mode ===
            "decrypt"
            ? "decrypt"
            : "encrypt"
        );

        setKeyword(
          typeof savedState?.keyword ===
            "string"
            ? savedState.keyword
            : ""
        );

        setMessage(
          typeof savedState?.message ===
            "string"
            ? savedState.message
            : ""
        );

        setLessonStarted(
          Boolean(
            savedState?.lessonStarted
          )
        );

        const savedCurrentStep =
          Number(
            savedState?.currentStep
          );

        const savedCompletedStep =
          Number(
            savedState?.completedStep
          );

        setCurrentStep(
          savedCurrentStep >= 1 &&
            savedCurrentStep <=
              TOTAL_STEPS
            ? savedCurrentStep
            : 1
        );

        setCompletedStep(
          savedCompletedStep >= 0 &&
            savedCompletedStep <=
              TOTAL_STEPS
            ? savedCompletedStep
            : 0
        );
      }
    } catch (error) {
      console.error(
        "[Playfair state restore failed]",
        error
      );
    } finally {
      setStorageReady(true);
    }
  }, []);

  useEffect(() => {
    if (!storageReady) {
      return;
    }

    try {
      window.localStorage.setItem(
        STORAGE_KEY,

        JSON.stringify({
          mode,
          keyword,
          message,
          lessonStarted,
          currentStep,
          completedStep,
        })
      );
    } catch (error) {
      console.error(
        "[Playfair state save failed]",
        error
      );
    }
  }, [
    storageReady,
    mode,
    keyword,
    message,
    lessonStarted,
    currentStep,
    completedStep,
  ]);

  const normalizedKeyword =
    normalizeLetters(keyword);

  const normalizedMessage =
    normalizeLetters(message);

  const matrix = useMemo(
    () =>
      createPlayfairMatrix(
        keyword
      ),
    [keyword]
  );

  const positions = useMemo(
    () =>
      createPositionMap(
        matrix
      ),
    [matrix]
  );

  const pairs = useMemo(
    () =>
      mode === "decrypt"
        ? prepareCiphertextPairs(
            message
          )
        : preparePlaintextPairs(
            message
          ),
    [
      mode,
      message,
    ]
  );

  const transformedPairs =
    useMemo(
      () =>
        pairs.map(
          (pair) =>
            transformPair({
              pair,
              matrix,
              positions,
              mode,
            })
        ),

      [
        pairs,
        matrix,
        positions,
        mode,
      ]
    );

  const finalOutput =
    useMemo(
      () =>
        transformedPairs
          .map(
            (pair) =>
              pair.output
          )
          .join(""),

      [transformedPairs]
    );

  const probablePlaintext =
    useMemo(
      () =>
        mode === "decrypt"
          ? removeProbableFillers(
              finalOutput
            )
          : "",

      [
        mode,
        finalOutput,
      ]
    );

  const progressPercentage =
    Math.round(
      (
        currentStep /
        TOTAL_STEPS
      ) *
        100
    );

  const activeStepInformation =
    STEP_INFORMATION[
      currentStep - 1
    ];

  function handleModeChange(
    nextMode
  ) {
    if (nextMode === mode) {
      return;
    }

    setMode(nextMode);
    setMessage("");
    setLessonStarted(false);
    setCurrentStep(1);
    setCompletedStep(0);
    setValidationError("");
  }

  function updateKeyword(value) {
    setKeyword(value);
    setLessonStarted(false);
    setCurrentStep(1);
    setCompletedStep(0);
    setValidationError("");
  }

  function updateMessage(value) {
    setMessage(value);
    setLessonStarted(false);
    setCurrentStep(1);
    setCompletedStep(0);
    setValidationError("");
  }

  function startLesson(event) {
    event.preventDefault();

    if (!normalizedKeyword) {
      setValidationError(
        "Please enter a valid keyword."
      );

      return;
    }

    if (!normalizedMessage) {
      setValidationError(
        mode === "encrypt"
          ? "Please enter plaintext."
          : "Please enter ciphertext."
      );

      return;
    }

    if (
      mode === "decrypt" &&
      normalizedMessage.length %
        2 !==
        0
    ) {
      setValidationError(
        "Playfair ciphertext normally contains an even number of letters. X will temporarily complete the last pair."
      );
    } else {
      setValidationError("");
    }

    setLessonStarted(true);
    setCurrentStep(1);
    setCompletedStep(0);
  }

  function continueLesson() {
    if (
      currentStep >=
      TOTAL_STEPS
    ) {
      setCompletedStep(
        TOTAL_STEPS
      );

      return;
    }

    setCompletedStep(
      (previousValue) =>
        Math.max(
          previousValue,
          currentStep
        )
    );

    setCurrentStep(
      (previousValue) =>
        Math.min(
          previousValue + 1,
          TOTAL_STEPS
        )
    );
  }

  function previousStep() {
    setCurrentStep(
      (previousValue) =>
        Math.max(
          previousValue - 1,
          1
        )
    );
  }

  function openStep(stepNumber) {
    const isAccessible =
      stepNumber === 1 ||
      stepNumber <=
        completedStep + 1;

    if (!isAccessible) {
      return;
    }

    setCurrentStep(stepNumber);
  }

  function finishLesson() {
    setCompletedStep(
      TOTAL_STEPS
    );
  }

  function editQuestion() {
    setLessonStarted(false);
    setCurrentStep(1);
    setCompletedStep(0);
  }

  function resetLesson() {
    setMode("encrypt");
    setKeyword("");
    setMessage("");
    setLessonStarted(false);
    setCurrentStep(1);
    setCompletedStep(0);
    setValidationError("");

    try {
      window.localStorage.removeItem(
        STORAGE_KEY
      );
    } catch (error) {
      console.error(
        "[Playfair state reset failed]",
        error
      );
    }
  }

  function renderActiveStep() {
    if (mode === "encrypt") {
      if (currentStep === 1) {
        return (
          <EncryptStep1CreateMatrix
            keyword={keyword}
            matrix={matrix}
          />
        );
      }

      if (currentStep === 2) {
        return (
          <EncryptStep2SplitPairs
            plaintext={message}
            pairs={pairs}
          />
        );
      }

      if (currentStep === 3) {
        return (
          <EncryptStep3ApplyRules
            matrix={matrix}
            transformedPairs={
              transformedPairs
            }
          />
        );
      }

      return (
        <EncryptStep4Ciphertext
          keyword={keyword}
          plaintext={message}
          transformedPairs={
            transformedPairs
          }
          finalOutput={
            finalOutput
          }
        />
      );
    }

    if (currentStep === 1) {
      return (
        <DecryptStep1CreateMatrix
          keyword={keyword}
          matrix={matrix}
        />
      );
    }

    if (currentStep === 2) {
      return (
        <DecryptStep2SplitPairs
          ciphertext={message}
          pairs={pairs}
        />
      );
    }

    if (currentStep === 3) {
      return (
        <DecryptStep3ApplyRules
          matrix={matrix}
          transformedPairs={
            transformedPairs
          }
        />
      );
    }

    return (
      <DecryptStep4Plaintext
        keyword={keyword}
        ciphertext={message}
        transformedPairs={
          transformedPairs
        }
        finalOutput={
          finalOutput
        }
        probablePlaintext={
          probablePlaintext
        }
      />
    );
  }

  if (!storageReady) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />

          <p className="mb-0 mt-3 text-sm font-black italic text-black">
            Loading Playfair lesson...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-3 py-4 sm:px-5 sm:py-5 lg:px-6">
      <div className="mx-auto max-w-6xl">
        <section className="overflow-hidden rounded-[26px] border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 px-4 py-4 sm:px-6 lg:flex-row lg:items-center">
            <div>
              <span className="inline-flex rounded-full bg-green-50 px-3 py-1 text-[10px] font-black italic uppercase tracking-[0.16em] text-black">
                Substitution Cipher
              </span>

              <h1 className="mb-0 mt-2 text-2xl font-black italic text-black sm:text-3xl">
                Playfair Cipher
              </h1>

              <p className="mb-0 mt-1 max-w-xl text-xs font-semibold leading-5 text-slate-500 sm:text-sm">
                Learn each part through a smooth,
                guided step-by-step process.
              </p>
            </div>

            <div className="inline-flex w-fit rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() =>
                  handleModeChange(
                    "encrypt"
                  )
                }
                className={`rounded-lg px-4 py-2 text-xs font-black italic transition ${
                  mode === "encrypt"
                    ? "bg-green-700 text-white shadow-sm"
                    : "text-black hover:bg-white"
                }`}
              >
                Encryption
              </button>

              <button
                type="button"
                onClick={() =>
                  handleModeChange(
                    "decrypt"
                  )
                }
                className={`rounded-lg px-4 py-2 text-xs font-black italic transition ${
                  mode === "decrypt"
                    ? "bg-violet-700 text-white shadow-sm"
                    : "text-black hover:bg-white"
                }`}
              >
                Decryption
              </button>
            </div>
          </div>

          {!lessonStarted ? (
            <motion.div
              initial={{
                opacity: 0,
                y: 10,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.3,
              }}
              className="p-4 sm:p-6"
            >
              <div className="mb-4">
                <p className="mb-0 text-[10px] font-black italic uppercase tracking-[0.18em] text-blue-700">
                  Create Question
                </p>

                <h2 className="mb-0 mt-1 text-xl font-black italic text-black">
                  Enter Your Playfair Problem
                </h2>
              </div>

              <form
                onSubmit={
                  startLesson
                }
                className="grid gap-4 lg:grid-cols-[0.9fr_1.25fr_auto]"
              >
                <label>
                  <span className="mb-2 block text-[11px] font-black italic uppercase tracking-wider text-black">
                    Keyword
                  </span>

                  <input
                    value={keyword}
                    onChange={(
                      event
                    ) =>
                      updateKeyword(
                        event.target
                          .value
                      )
                    }
                    placeholder="Enter keyword"
                    autoComplete="off"
                    spellCheck={
                      false
                    }
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 font-mono text-sm font-black italic uppercase text-black outline-none transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
                  />

                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {KEYWORD_EXAMPLES.map(
                      (
                        example
                      ) => (
                        <button
                          key={
                            example
                          }
                          type="button"
                          onClick={() =>
                            updateKeyword(
                              example
                            )
                          }
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-[10px] font-black italic text-black transition hover:border-blue-500 hover:bg-blue-50"
                        >
                          {
                            example
                          }
                        </button>
                      )
                    )}
                  </div>
                </label>

                <label>
                  <span className="mb-2 block text-[11px] font-black italic uppercase tracking-wider text-black">
                    {mode ===
                    "encrypt"
                      ? "Plaintext"
                      : "Ciphertext"}
                  </span>

                  <input
                    value={message}
                    onChange={(
                      event
                    ) =>
                      updateMessage(
                        event.target
                          .value
                      )
                    }
                    placeholder={
                      mode ===
                      "encrypt"
                        ? "Enter plaintext"
                        : "Enter ciphertext"
                    }
                    autoComplete="off"
                    spellCheck={
                      false
                    }
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 font-mono text-sm font-black italic uppercase text-black outline-none transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
                  />

                  {mode ===
                    "encrypt" && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {MESSAGE_EXAMPLES.map(
                        (
                          example
                        ) => (
                          <button
                            key={
                              example
                            }
                            type="button"
                            onClick={() =>
                              updateMessage(
                                example
                              )
                            }
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-[10px] font-black italic text-black transition hover:border-blue-500 hover:bg-blue-50"
                          >
                            {
                              example
                            }
                          </button>
                        )
                      )}
                    </div>
                  )}
                </label>

                <div className="flex items-start gap-2 lg:items-end">
                  <button
                    type="submit"
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-xs font-black italic text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg"
                  >
                    Start Lesson
                    <ArrowRight
                      size={16}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={
                      resetLesson
                    }
                    aria-label="Reset lesson"
                    className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-black transition hover:bg-slate-100"
                  >
                    <RotateCcw
                      size={17}
                    />
                  </button>
                </div>
              </form>

              {validationError && (
                <motion.div
                  initial={{
                    opacity: 0,
                    y: -4,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-black italic text-black"
                >
                  {
                    validationError
                  }
                </motion.div>
              )}
            </motion.div>
          ) : (
            <div className="p-3 sm:p-5">
              <div className="mb-4 rounded-2xl border border-slate-200 bg-slate-50 p-3 sm:p-4">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <p className="mb-0 text-[10px] font-black italic uppercase tracking-[0.16em] text-blue-700">
                      {
                        getFriendlyModeName(
                          mode
                        )
                      }{" "}
                      Lesson
                    </p>

                    <h2 className="mb-0 mt-1 text-lg font-black italic text-black">
                      {
                        activeStepInformation.title
                      }
                    </h2>

                    <p className="mb-0 mt-1 text-xs font-semibold text-slate-500">
                      {
                        activeStepInformation.description
                      }
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={
                      editQuestion
                    }
                    className="w-fit rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] font-black italic text-black transition hover:bg-slate-100"
                  >
                    Edit Question
                  </button>
                </div>

                <div className="mt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black italic text-black">
                      Step{" "}
                      {
                        currentStep
                      }{" "}
                      of{" "}
                      {
                        TOTAL_STEPS
                      }
                    </span>

                    <span className="text-[10px] font-black italic text-blue-700">
                      {
                        progressPercentage
                      }
                      %
                    </span>
                  </div>

                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                    <motion.div
                      initial={
                        false
                      }
                      animate={{
                        width: `${progressPercentage}%`,
                      }}
                      transition={{
                        duration: 0.45,
                        ease: [
                          0.22,
                          1,
                          0.36,
                          1,
                        ],
                      }}
                      className="h-full rounded-full bg-blue-600"
                    />
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {STEP_INFORMATION.map(
                    (
                      step
                    ) => {
                      const StepIcon =
                        step.icon;

                      const completed =
                        step.number <=
                        completedStep;

                      const active =
                        step.number ===
                        currentStep;

                      const accessible =
                        step.number ===
                          1 ||
                        step.number <=
                          completedStep +
                            1;

                      return (
                        <button
                          key={
                            step.number
                          }
                          type="button"
                          disabled={
                            !accessible
                          }
                          onClick={() =>
                            openStep(
                              step.number
                            )
                          }
                          className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left transition ${
                            active
                              ? "border-blue-300 bg-blue-50 shadow-sm"
                              : completed
                                ? "border-green-200 bg-green-50"
                                : accessible
                                  ? "border-slate-200 bg-white hover:border-blue-200"
                                  : "cursor-not-allowed border-slate-100 bg-slate-100 opacity-60"
                          }`}
                        >
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                              active
                                ? "bg-blue-600 text-white"
                                : completed
                                  ? "bg-green-700 text-white"
                                  : "bg-slate-200 text-slate-600"
                            }`}
                          >
                            {completed ? (
                              <Check
                                size={
                                  15
                                }
                              />
                            ) : (
                              <StepIcon
                                size={
                                  15
                                }
                              />
                            )}
                          </span>

                          <span className="min-w-0">
                            <span className="block text-[9px] font-black italic uppercase tracking-wider text-slate-400">
                              Step{" "}
                              {
                                step.number
                              }
                            </span>

                            <span className="block truncate text-[11px] font-black italic text-black">
                              {
                                step.shortTitle
                              }
                            </span>
                          </span>
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              <div className="relative overflow-hidden rounded-[24px]">
                <AnimatePresence
                  mode="wait"
                  initial={
                    false
                  }
                >
                  <motion.div
                    key={`${mode}-${currentStep}`}
                    variants={
                      animationVariants
                    }
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{
                      duration: 0.38,
                      ease: [
                        0.22,
                        1,
                        0.36,
                        1,
                      ],
                    }}
                  >
                    {renderActiveStep()}
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="mt-4 flex flex-col-reverse justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-3 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={
                    previousStep
                  }
                  disabled={
                    currentStep ===
                    1
                  }
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-black italic text-black transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowLeft
                    size={15}
                  />
                  Previous
                </button>

                <p className="mb-0 hidden text-[11px] font-bold italic text-slate-500 sm:block">
                  {currentStep <
                  TOTAL_STEPS
                    ? `Complete this step, then continue to ${STEP_INFORMATION[currentStep].shortTitle}.`
                    : "Review the final result and complete the lesson."}
                </p>

                {currentStep <
                TOTAL_STEPS ? (
                  <button
                    type="button"
                    onClick={
                      continueLesson
                    }
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-xs font-black italic text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg"
                  >
                    Continue
                    <ArrowRight
                      size={15}
                    />
                  </button>
                ) : completedStep ===
                  TOTAL_STEPS ? (
                  <div className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-green-50 px-5 text-xs font-black italic text-green-800">
                    <CheckCircle2
                      size={16}
                    />
                    Lesson Completed
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={
                      finishLesson
                    }
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-green-700 px-5 text-xs font-black italic text-white shadow-md transition hover:-translate-y-0.5 hover:bg-green-800"
                  >
                    <CheckCircle2
                      size={16}
                    />
                    Complete Lesson
                  </button>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  KeyRound,
  Sparkles,
} from "lucide-react";
import {
  motion,
  useReducedMotion,
} from "framer-motion";
import { useMemo } from "react";

const SINGLE_CHARACTERS = [
  "A",
  "B",
  "C",
  "D",
  "E",
  "F",
  "G",
  "H",
  "I",
  "J",
  "K",
  "L",
  "M",
  "N",
  "O",
  "P",
  "Q",
  "R",
  "S",
  "T",
  "U",
  "V",
  "W",
  "X",
  "Y",
  "Z",
];

const DOUBLE_PAIRS = [
  "AB",
  "CD",
  "EF",
  "GH",
  "IJ",
  "KL",
  "MN",
  "OP",
  "QR",
  "ST",
  "UV",
  "WX",
  "YZ",
  "01",
];

const CIPHER_PAIRS = [
  "X7",
  "4F",
  "A2",
  "C9",
  "7B",
  "K3",
  "Q8",
  "F1",
];

const MOBILE_VISIBLE_COUNT = 28;

const CLOUD_LAYOUT = [
  [6, 11],
  [16, 7],
  [28, 15],
  [41, 8],
  [57, 14],
  [72, 7],
  [86, 13],
  [10, 27],
  [22, 34],
  [78, 30],
  [91, 25],
  [5, 44],
  [17, 53],
  [84, 49],
  [94, 58],
  [8, 69],
  [24, 77],
  [39, 86],
  [62, 82],
  [79, 73],
  [92, 88],
  [32, 5],
  [66, 4],
  [48, 24],
  [52, 77],
  [3, 89],
  [97, 39],
  [14, 17],
  [34, 28],
  [68, 24],
  [88, 20],
  [12, 60],
  [31, 65],
  [72, 63],
  [89, 69],
  [20, 91],
  [47, 92],
  [69, 90],
  [82, 91],
  [18, 40],
  [38, 18],
  [63, 17],
  [82, 39],
  [15, 82],
  [37, 74],
  [66, 72],
  [86, 81],
  [94, 45],
];

function buildCloudItems() {
  const rawItems = [
    ...SINGLE_CHARACTERS.map((value) => ({
      value,
      type: "single",
    })),

    ...DOUBLE_PAIRS.map((value) => ({
      value,
      type: "pair",
    })),

    ...CIPHER_PAIRS.map((value) => ({
      value,
      type: "cipher",
    })),
  ];

  return rawItems.map((item, index) => {
    const [left, top] =
      CLOUD_LAYOUT[index] ?? [
        4 + ((index * 17) % 90),
        6 + ((index * 19) % 84),
      ];

    const layer =
      item.type === "single"
        ? "background"
        : item.type === "pair"
          ? "middle"
          : "foreground";

    return {
      ...item,

      id: `${item.type}-${index}-${item.value}`,

      left,
      top,
      layer,

      direction:
        index % 2 === 0 ? 1 : -1,

      duration:
        layer === "background"
          ? 15 + (index % 4)
          : layer === "middle"
            ? 11 + (index % 4)
            : 8 + (index % 3),

      delay:
        (index % 10) * 0.22,

      driftX:
        layer === "background"
          ? 10 + (index % 3) * 3
          : layer === "middle"
            ? 13 + (index % 4) * 3
            : 17 + (index % 3) * 4,

      driftY:
        layer === "background"
          ? 9 + (index % 3) * 2
          : layer === "middle"
            ? 12 + (index % 3) * 3
            : 15 + (index % 2) * 4,
    };
  });
}

function itemColor(type, index) {
  if (type === "cipher") {
    return index % 2 === 0
      ? "text-green-700"
      : "text-cyan-700";
  }

  if (type === "pair") {
    return index % 3 === 0
      ? "text-cyan-700/75"
      : "text-green-800/70";
  }

  return index % 5 === 0
    ? "text-cyan-800/20"
    : "text-slate-900/16";
}

function itemSize(type, index) {
  if (type === "cipher") {
    return index % 2 === 0
      ? "text-xl sm:text-2xl lg:text-3xl"
      : "text-lg sm:text-xl lg:text-2xl";
  }

  if (type === "pair") {
    return index % 3 === 0
      ? "text-2xl sm:text-3xl lg:text-4xl"
      : "text-xl sm:text-2xl lg:text-3xl";
  }

  const sizes = [
    "text-4xl sm:text-5xl lg:text-6xl",
    "text-3xl sm:text-4xl lg:text-5xl",
    "text-5xl sm:text-6xl lg:text-7xl",
    "text-2xl sm:text-3xl lg:text-4xl",
  ];

  return sizes[index % sizes.length];
}

function FloatingItem({
  item,
  index,
  reduceMotion,
}) {
  const background =
    item.layer === "background";

  const foreground =
    item.layer === "foreground";

  const baseOpacity = background
    ? 0.16
    : foreground
      ? 0.78
      : 0.5;

  return (
    <motion.span
      initial={{
        opacity: 0,
        scale: 0.9,
      }}
      animate={
        reduceMotion
          ? {
              opacity: baseOpacity,
              scale: 1,
            }
          : {
              opacity: [
                Math.max(
                  0.08,
                  baseOpacity - 0.08
                ),
                baseOpacity,
                Math.max(
                  0.1,
                  baseOpacity - 0.04
                ),
                baseOpacity,
              ],

              x: [
                0,
                item.driftX *
                  item.direction,
                -item.driftX * 0.45,
                0,
              ],

              y: [
                0,
                -item.driftY,
                item.driftY * 0.45,
                0,
              ],

              rotate: [
                0,
                2.5 * item.direction,
                -1.5 * item.direction,
                0,
              ],
            }
      }
      transition={{
        duration: item.duration,

        repeat:
          reduceMotion
            ? 0
            : Infinity,

        delay: item.delay,

        ease: "easeInOut",
      }}
      whileHover={{
        scale: 1.14,
        opacity: 1,

        transition: {
          duration: 0.18,
        },
      }}
      className={`
        absolute
        cursor-default
        select-none
        whitespace-nowrap
        font-mono
        font-black
        tracking-tight

        ${itemColor(
          item.type,
          index
        )}

        ${itemSize(
          item.type,
          index
        )}

        ${
          index >=
          MOBILE_VISIBLE_COUNT
            ? "hidden sm:block"
            : ""
        }
      `}
      style={{
        left: `${item.left}%`,
        top: `${item.top}%`,
      }}
    >
      {item.value}
    </motion.span>
  );
}

function CenterContent() {
  return (
    <div
      className="
        pointer-events-none
        relative
        z-20
        mx-auto
        flex
        min-h-[520px]
        w-full
        max-w-3xl
        items-center
        justify-center
        px-4
        text-center
        sm:min-h-[600px]
      "
    >
      <div
        className="
          pointer-events-auto
          max-w-xl
        "
      >
        <div
          className="
            inline-flex
            items-center
            gap-2
            rounded-full
            border
            border-green-200
            bg-white/85
            px-3
            py-2
            text-xs
            font-black
            text-green-800
            backdrop-blur
          "
        >
          <Sparkles size={15} />

          Visual Cryptography Lab
        </div>

        <h1
          className="
            mt-5
            text-4xl
            font-black
            leading-[1.05]
            tracking-tight
            text-slate-950
            sm:text-5xl
            lg:text-6xl
          "
        >
          Learn cryptography

          <span
            className="
              block
              text-green-700
            "
          >
            one shift at a time
          </span>
        </h1>

        <p
          className="
            mx-auto
            mt-4
            max-w-lg
            text-sm
            leading-6
            text-slate-600
            sm:text-base
          "
        >
          Explore letters, pairs, and cipher
          patterns through interactive lessons.
        </p>

        <div
          className="
            mt-7
            flex
            flex-col
            justify-center
            gap-3
            sm:flex-row
          "
        >
          <Link
            href="/learn"
            className="
              inline-flex
              min-h-12
              items-center
              justify-center
              gap-2
              rounded-xl
              bg-green-700
              px-6
              text-decoration-none
              text-sm
              font-black
              text-white
              shadow-lg
              shadow-green-700/15
              transition
              hover:bg-green-800
            "
          >
            <BookOpen size={18} />

            Start learning

            <ArrowRight size={16} />
          </Link>

          <Link
            href="/learn/caesar"
            className="
              inline-flex
              min-h-12
              items-center
              justify-center
              gap-2
              rounded-xl
              border
              border-green-200
              bg-white/85
              px-6
              text-decoration-none
              text-sm
              font-black
              text-green-800
              backdrop-blur
              transition
              hover:border-green-600
              hover:bg-green-50
            "
          >
            <KeyRound size={18} />

            Try Caesar
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function HeroSection() {
  const reduceMotion =
    useReducedMotion();

  const cloudItems = useMemo(
    () => buildCloudItems(),
    []
  );

  return (
    <section
      className="
        relative
        min-h-screen
        overflow-hidden
        border-b
        border-green-100
        bg-white
      "
    >
      <div
        className="
          pointer-events-none
          absolute
          -left-52
          -top-52
          h-[560px]
          w-[560px]
          rounded-full
          bg-green-100/75
          blur-3xl
        "
      />

      <div
        className="
          pointer-events-none
          absolute
          -bottom-56
          -right-52
          h-[620px]
          w-[620px]
          rounded-full
          bg-cyan-100/45
          blur-3xl
        "
      />

      <div
        className="
          pointer-events-none
          absolute
          inset-0
          opacity-25
          [background-image:linear-gradient(rgba(22,163,74,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(22,163,74,0.035)_1px,transparent_1px)]
          [background-size:44px_44px]
        "
      />

      <div
        className="
          absolute
          inset-0
          overflow-hidden
        "
      >
        {cloudItems.map(
          (item, index) => (
            <FloatingItem
              key={item.id}
              item={item}
              index={index}
              reduceMotion={
                reduceMotion
              }
            />
          )
        )}
      </div>

      <div
        className="
          pointer-events-none
          absolute
          left-1/2
          top-1/2
          h-[58%]
          w-[52%]
          -translate-x-1/2
          -translate-y-1/2
          rounded-full
          bg-white/88
          blur-3xl
        "
      />

      <CenterContent />

      <div
        className="
          pointer-events-none
          absolute
          inset-x-0
          top-0
          h-20
          bg-gradient-to-b
          from-white
          to-transparent
        "
      />

      <div
        className="
          pointer-events-none
          absolute
          inset-x-0
          bottom-0
          h-20
          bg-gradient-to-t
          from-white
          to-transparent
        "
      />
    </section>
  );
}
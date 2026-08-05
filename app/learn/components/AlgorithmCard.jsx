import Link from "next/link";
import {
  ArrowRight,
  Binary,
  Clock3,
  Columns3,
  Grid3X3,
  KeyRound,
  LockKeyhole,
  Network,
  Rows3,
  ShieldCheck,
  Shuffle,
  Sigma,
  TableProperties,
} from "lucide-react";

function AlgorithmIcon({
  name,
  size = 23,
}) {
  const iconMap = {
    rows: Rows3,
    sigma: Sigma,
    binary: Binary,
    grid: Grid3X3,
    key: KeyRound,
    table: TableProperties,
    network: Network,
    columns: Columns3,
    shuffle: Shuffle,
    shield: ShieldCheck,
    lock: LockKeyhole,
  };

  const Icon = iconMap[name] || KeyRound;

  return <Icon size={size} />;
}

export default function AlgorithmCard({
  algorithm,
  index,
}) {
  return (
    <Link
      href={`/learn/${algorithm.id}`}
      className="
        group
        flex
        h-full
        flex-col
        rounded-3xl
        border
        border-green-100
        bg-white
        p-5
        text-decoration-none
        shadow-sm
        transition-all
        duration-200
        hover:-translate-y-1
        hover:border-green-300
        hover:shadow-xl
      "
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className="
            flex
            h-12
            w-12
            items-center
            justify-center
            rounded-2xl
            bg-green-50
            text-green-800
            transition
            group-hover:bg-green-700
            group-hover:text-white
          "
        >
          <AlgorithmIcon
            name={algorithm.icon}
            size={23}
          />
        </span>

        <span
          className="
            rounded-full
            border
            border-green-100
            bg-green-50
            px-3
            py-1
            text-[11px]
            font-bold
            text-green-800
          "
        >
          {algorithm.level}
        </span>
      </div>

      <p className="mb-0 mt-5 text-xs font-bold uppercase tracking-wider text-green-700">
        Lesson {String(index + 1).padStart(2, "0")}
      </p>

      <h2 className="mb-0 mt-2 text-xl font-black text-black">
        {algorithm.name}
      </h2>

      <p className="mb-0 mt-2 text-sm leading-6 text-black/55">
        {algorithm.summary}
      </p>

      <div className="mt-auto pt-5">
        <div className="flex items-center justify-between border-t border-green-100 pt-4">
          <span className="flex items-center gap-2 text-xs font-semibold text-black/45">
            <Clock3 size={15} />
            Animated lesson
          </span>

          <span
            className="
              flex
              h-9
              w-9
              items-center
              justify-center
              rounded-xl
              bg-black
              text-white
              transition
              group-hover:bg-green-700
            "
          >
            <ArrowRight size={17} />
          </span>
        </div>
      </div>
    </Link>
  );
}
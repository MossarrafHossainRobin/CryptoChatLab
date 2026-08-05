import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Binary,
  Columns3,
  Grid3X3,
  KeyRound,
  LockKeyhole,
  Network,
  PlayCircle,
  Rows3,
  ShieldCheck,
  Shuffle,
  Sigma,
  TableProperties,
} from "lucide-react";

import {
  getAdjacentAlgorithms,
  getLearnAlgorithm,
} from "../data/algorithms";

import AlgorithmSimulator from "./AlgorithmSimulator";
import TopicNavigation from "./TopicNavigation";
import TopicSections from "./TopicSections";

function AlgorithmIcon({
  name,
  size = 27,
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

export default function AlgorithmTopicPage({
  algorithmId,
}) {
  const algorithm =
    getLearnAlgorithm(algorithmId);

  if (!algorithm) {
    notFound();
  }

  const {
    previous,
    next,
  } = getAdjacentAlgorithms(
    algorithm.id
  );

  /*
    Only serializable data is passed to AlgorithmSimulator.

    Although algorithm is now already a plain object,
    this explicit object also protects the component from
    accidental non-serializable additions in the future.
  */
  const simulatorAlgorithm = {
    id: algorithm.id,
    name: algorithm.name,
    shortName: algorithm.shortName,
    category: algorithm.category,
    level: algorithm.level,
    summary: algorithm.summary,
    formula: algorithm.formula,
    decryptFormula:
      algorithm.decryptFormula,
    defaultText:
      algorithm.defaultText,
    defaultKey:
      algorithm.defaultKey,
    keyLabel:
      algorithm.keyLabel,
    keyPlaceholder:
      algorithm.keyPlaceholder,
    theory: algorithm.theory,
    example: algorithm.example,
    security: algorithm.security,
    educationalOnly:
      Boolean(algorithm.educationalOnly),
  };

  return (
    <main className="min-h-screen bg-white text-black">
      <section className="border-b border-green-100 bg-gradient-to-br from-green-950 via-green-800 to-black text-white">
        <div className="container py-5">
          <Link
            href="/learn"
            className="
              mb-4
              inline-flex
              items-center
              gap-2
              text-decoration-none
              text-white/60
              transition
              hover:text-white
            "
          >
            <ArrowLeft size={17} />
            Back to all lessons
          </Link>

          <div className="row align-items-center g-4">
            <div className="col-lg-8">
              <div className="d-flex align-items-center gap-3">
                <span
                  className="
                    d-flex
                    h-14
                    w-14
                    shrink-0
                    align-items-center
                    justify-content-center
                    rounded-4
                    bg-white
                    text-success
                  "
                >
                  <AlgorithmIcon
                    name={algorithm.icon}
                    size={27}
                  />
                </span>

                <div>
                  <p className="mb-1 small fw-bold text-success-subtle">
                    {algorithm.category}
                  </p>

                  <h1 className="mb-0 display-6 fw-bold">
                    {algorithm.name}
                  </h1>
                </div>
              </div>

              <p className="mb-0 mt-4 max-w-3xl fs-5 text-white-50">
                {algorithm.summary}
              </p>
            </div>

            <div className="col-lg-4">
              <div className="rounded-4 border border-white border-opacity-25 bg-white bg-opacity-10 p-4">
                <div className="d-flex align-items-center gap-3">
                  <PlayCircle size={25} />

                  <div>
                    <p className="mb-1 small text-white-50">
                      Lesson format
                    </p>

                    <p className="mb-0 fw-bold">
                      Theory and animated simulation
                    </p>
                  </div>
                </div>

                <div className="mt-3 d-flex align-items-center justify-content-between">
                  <span className="small text-white-50">
                    Difficulty
                  </span>

                  <span className="badge rounded-pill bg-white text-success">
                    {algorithm.level}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container py-5">
        <div className="row g-4">
          <div className="col-xl-4">
            <TopicSections
              algorithm={simulatorAlgorithm}
            />
          </div>

          <div className="col-xl-8">
            <AlgorithmSimulator
              algorithm={simulatorAlgorithm}
            />
          </div>
        </div>

        <TopicNavigation
          previous={previous}
          next={next}
        />
      </section>
    </main>
  );
}
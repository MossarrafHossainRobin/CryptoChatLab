"use client";

import { useMemo, useState } from "react";
import {
  BookOpen,
  Search,
  ShieldCheck,
  Sparkles,
  X,
  Lock,
  KeyRound,
  Hash,
  FileKey,
  Network,
  ArrowRight,
} from "lucide-react";

/* ------------------------- Embedded Algorithm Data (sorted by level) ------------------------- */
const learnAlgorithms = [
  // Beginner
  {
    id: "caesar",
    name: "Caesar Cipher",
    category: "Classical",
    level: "Beginner",
    summary: "Shift cipher with fixed letter substitution.",
  },
  {
    id: "playfair",
    name: "Playfair Cipher",
    category: "Classical",
    level: "Beginner",
    summary: "Digraph substitution using a 5×5 matrix.",
  },
  {
    id: "rail-fence",
    name: "Rail Fence Cipher",
    category: "Classical",
    level: "Beginner",
    summary: "Zigzag transposition cipher that rearranges characters.",
  },
  // Intermediate
  {
    id: "autokey",
    name: "Autokey Cipher",
    category: "Classical",
    level: "Intermediate",
    summary: "Vigenère variant with plaintext‑driven key.",
  },
  {
    id: "vigenere",
    name: "Vigenère Cipher",
    category: "Classical",
    level: "Intermediate",
    summary: "Polyalphabetic substitution with keyword.",
  },
  {
    id: "columnar",
    name: "Columnar Transposition Cipher",
    category: "Classical",
    level: "Intermediate",
    summary: "Rearranges plaintext into columns based on a keyword.",
  },
  // Advanced
  {
    id: "des",
    name: "DES",
    category: "Symmetric",
    level: "Advanced",
    summary: "Block cipher with 56‑bit key.",
  },
  {
    id: "aes",
    name: "AES",
    category: "Symmetric",
    level: "Advanced",
    summary: "Modern block cipher with 128/192/256‑bit keys.",
  },
];

const categoryIcons = {
  Classical: KeyRound,
  Symmetric: Lock,
  Asymmetric: Network,
  Hash: Hash,
};

const levelBadgeClasses = {
  Beginner: "bg-success",
  Intermediate: "bg-warning text-dark",
  Advanced: "bg-danger",
};

function getAlgorithmIcon(algorithm) {
  return categoryIcons[algorithm.category] || FileKey;
}

export default function LearnLanding() {
  const [q, setQ] = useState("");
  const [level, setLevel] = useState("All");

  const list = useMemo(() => {
    return learnAlgorithms.filter((a) => {
      const matchesQuery =
        !q.trim() ||
        `${a.name} ${a.category} ${a.summary}`
          .toLowerCase()
          .includes(q.trim().toLowerCase());
      const matchesLevel =
        level === "All" || a.level === level;
      return matchesQuery && matchesLevel;
    });
  }, [q, level]);

  return (
    <main className="min-h-screen bg-white text-black">
      {/* ---------- Animated Hero Banner (blue navbar style) ---------- */}
      <section
        className="position-relative overflow-hidden text-white"
        style={{
          background: "linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)",
        }}
      >
        <div className="hero-shape shape-1"></div>
        <div className="hero-shape shape-2"></div>
        <div className="hero-shape shape-3"></div>

        <div className="container py-5 position-relative" style={{ zIndex: 2 }}>
          <div className="row align-items-center g-4 py-lg-4">
            <div className="col-lg-8">
              <div className="mb-3 d-inline-flex align-items-center gap-2 rounded-pill border border-white/25 bg-white/10 px-3 py-2 small fw-bold">
                <Sparkles size={16} />
                Interactive Cryptography Course
              </div>
              <h1 className="display-5 fw-bold mb-3">
                Learn every algorithm through animated simulation
              </h1>
              <p className="fs-5 text-white-50 mb-0">
                Theory, formula, example, encryption, decryption and step‑by‑step animation.
              </p>
            </div>
            <div className="col-lg-4">
              <div className="rounded-4 border border-white/25 bg-white/10 p-4 text-center">
                <div className="d-flex align-items-center justify-content-center mb-3">
                  <div
                    className="d-flex align-items-center justify-content-center rounded-3 bg-white text-primary"
                    style={{ width: 48, height: 48 }}
                  >
                    <ShieldCheck size={24} />
                  </div>
                </div>
                <p className="mb-0 small text-white-50">Available lessons</p>
                <p className="mb-0 fs-3 fw-bold">{learnAlgorithms.length}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Search & Filter Section ---------- */}
      <section className="container py-5">
        <div className="mb-4 d-flex flex-column flex-lg-row gap-3 align-items-lg-center justify-content-lg-between">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <BookOpen size={22} className="text-primary" />
              <h2 className="mb-0 fs-2 fw-bold">Algorithm lessons</h2>
            </div>
            <p className="mb-0 text-muted small">
              Choose a card to open the complete topic page.
            </p>
          </div>

          <div className="d-flex flex-column flex-sm-row gap-2">
            <div className="position-relative" style={{ minWidth: 280 }}>
              <Search
                size={18}
                className="position-absolute top-50 start-0 translate-middle-y ms-3 text-primary"
              />
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search algorithm..."
                className="form-control rounded-3 py-2 ps-5 pe-5"
              />
              {q && (
                <button
                  type="button"
                  onClick={() => setQ("")}
                  className="position-absolute top-50 end-0 translate-middle-y me-2 d-flex align-items-center justify-content-center rounded-circle border-0 bg-light text-dark"
                  style={{ width: 28, height: 28 }}
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="form-select rounded-3"
              style={{ maxWidth: 180 }}
            >
              <option value="All">All levels</option>
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select>
          </div>
        </div>

        {/* ---------- Algorithm Cards Grid ---------- */}
        {list.length ? (
          <div className="row g-4">
            {list.map((algorithm, index) => {
              const Icon = getAlgorithmIcon(algorithm);
              const badgeClass =
                levelBadgeClasses[algorithm.level] || "bg-secondary";

              return (
                <div key={algorithm.id} className="col-md-6 col-lg-4 col-xl-3">
                  <a
                    href={`/learn/${algorithm.id}`}
                    className="card h-100 border-0 shadow-sm rounded-4 text-decoration-none algorithm-card"
                    style={{
                      animation: `fadeInUp 0.5s ease ${index * 0.05}s both`,
                    }}
                  >
                    <div className="card-body p-4 d-flex flex-column">
                      <div className="d-flex align-items-start justify-content-between mb-3">
                        <div
                          className="d-flex align-items-center justify-content-center rounded-3 text-white"
                          style={{
                            width: 48,
                            height: 48,
                            background: "linear-gradient(135deg, #2563eb, #1e40af)",
                          }}
                        >
                          <Icon size={24} />
                        </div>
                        <span className={`badge ${badgeClass} rounded-pill px-3 py-2`}>
                          {algorithm.level}
                        </span>
                      </div>
                      <h3 className="h5 fw-bold mb-2">{algorithm.name}</h3>
                      <p className="text-muted small flex-grow-1 mb-3">
                        {algorithm.summary}
                      </p>
                      <div className="d-flex align-items-center justify-content-between mt-auto">
                        <span className="text-muted small text-uppercase fw-semibold">
                          {algorithm.category}
                        </span>
                        <span className="btn btn-sm btn-outline-primary rounded-pill fw-bold">
                          Learn
                          <ArrowRight size={14} className="ms-1" />
                        </span>
                      </div>
                    </div>
                  </a>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-4 border border-primary-subtle bg-primary-subtle p-5 text-center">
            <h3 className="h5 fw-bold">No matching lesson</h3>
            <p className="mb-0 text-secondary">Try another name or level.</p>
          </div>
        )}
      </section>

      {/* ---------- CSS Animations ---------- */}
      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .algorithm-card {
          transition: transform 0.3s ease, box-shadow 0.3s ease;
          cursor: pointer;
        }
        .algorithm-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 15px 30px rgba(0, 0, 0, 0.12) !important;
        }

        .hero-shape {
          position: absolute;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.05);
          pointer-events: none;
        }
        .shape-1 {
          width: 300px;
          height: 300px;
          top: -100px;
          right: -50px;
          animation: float 8s ease-in-out infinite;
        }
        .shape-2 {
          width: 200px;
          height: 200px;
          bottom: -80px;
          left: -30px;
          animation: float 10s ease-in-out infinite reverse;
        }
        .shape-3 {
          width: 150px;
          height: 150px;
          top: 50%;
          left: 40%;
          animation: float 12s ease-in-out infinite;
        }

        @keyframes float {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-30px);
          }
        }

        @media (max-width: 768px) {
          .display-5 {
            font-size: 2rem;
          }
          .fs-5 {
            font-size: 1rem;
          }
        }
      `}</style>
    </main>
  );
}
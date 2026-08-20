"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/firebase";
import { doc, onSnapshot } from "firebase/firestore";

export default function HomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [progress, setProgress] = useState({
    points: 0,
    completedAlgorithms: [],
    completedChallenges: [],
  });
  const [listening, setListening] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;

    const userStateRef = doc(db, "userStates", user.uid);
    const unsubscribe = onSnapshot(
      userStateRef,
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          setProgress({
            points: data.points || 0,
            completedAlgorithms: data.completedAlgorithms || [],
            completedChallenges: data.completedChallenges || [],
          });
        } else {
          setProgress({
            points: 0,
            completedAlgorithms: [],
            completedChallenges: [],
          });
        }
        setListening(true);
      },
      (error) => {
        console.error("Error fetching realtime progress:", error);
        setListening(true);
      }
    );

    return () => unsubscribe();
  }, [user]);

  if (loading || !user || !listening) {
    return (
      <div className="d-flex align-items-center justify-content-center min-vh-100 bg-light">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <main className="min-vh-100 bg-light">
      <UserDashboard user={user} progress={progress} />
    </main>
  );
}

function UserDashboard({ user, progress }) {
  const totalAlgorithms = 8;
  const completedAlgorithms = progress.completedAlgorithms || [];
  const completedChallenges = progress.completedChallenges || [];
  const totalPoints = progress.points || 0;
  const completedCount = completedAlgorithms.length;
  const challengeCount = completedChallenges.length;
  const completionPercent = Math.round((completedCount / totalAlgorithms) * 100);

  const level =
    totalPoints >= 80 ? "Cryptography Expert" :
    totalPoints >= 50 ? "Cipher Specialist" :
    totalPoints >= 20 ? "Learner" : "Beginner";

  const allAlgorithms = [
    { id: "caesar", name: "Caesar Cipher", level: "Beginner" },
    { id: "playfair", name: "Playfair Cipher", level: "Beginner" },
    { id: "autokey", name: "AutoKey Cipher", level: "Intermediate" },
    { id: "vigenere", name: "Vigenère Cipher", level: "Intermediate" },
    { id: "rail-fence", name: "Rail Fence Cipher", level: "Beginner" },
    { id: "columnar", name: "Columnar Transposition", level: "Intermediate" },
    { id: "des", name: "DES", level: "Advanced" },
    { id: "aes", name: "AES", level: "Advanced" },
  ];

  const achievements = [
    {
      title: "First Steps",
      description: "Complete your first algorithm",
      unlocked: completedCount > 0,
      icon: "bi bi-unlock-fill",
    },
    {
      title: "Classic Coder",
      description: "Complete all classical ciphers",
      unlocked: completedAlgorithms.filter(id => ["caesar", "playfair", "autokey", "vigenere", "rail-fence", "columnar-transposition"].includes(id)).length >= 6,
      icon: "bi bi-book-fill",
    },
    {
      title: "Modern Master",
      description: "Complete DES and AES",
      unlocked: completedAlgorithms.includes("des") && completedAlgorithms.includes("aes"),
      icon: "bi bi-shield-lock-fill",
    },
    {
      title: "Challenge Seeker",
      description: "Complete at least one challenge",
      unlocked: challengeCount > 0,
      icon: "bi bi-trophy-fill",
    },
  ];

  return (
    <div className="bg-white min-vh-100">
      {/* Header */}
      <section
        className="py-5 position-relative overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)",
        }}
      >
        <div
          className="position-absolute top-0 end-0 translate-middle"
          style={{ width: "400px", height: "400px", background: "rgba(255,255,255,0.05)", borderRadius: "50%" }}
        ></div>
        <div
          className="position-absolute bottom-0 start-0 translate-middle"
          style={{ width: "300px", height: "300px", background: "rgba(255,255,255,0.03)", borderRadius: "50%" }}
        ></div>

        <div className="container position-relative">
          <div className="row align-items-center g-4">
            <div className="col-lg-8">
              <div className="d-flex align-items-center gap-4">
                <div className="position-relative flex-shrink-0">
                  <img
                    src={user.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.displayName || "User")}&background=2563eb&color=fff&bold=true`}
                    alt={user.displayName}
                    className="rounded-circle border border-3 border-white border-opacity-50"
                    width="90"
                    height="90"
                    style={{ objectFit: "cover" }}
                  />
                  <span
                    className="position-absolute bottom-0 end-0 bg-success rounded-circle border border-2 border-white"
                    style={{ width: "20px", height: "20px" }}
                  ></span>
                </div>
                <div>
                  <span className="badge bg-light text-primary text-uppercase small fw-bold">
                    {level}
                  </span>
                  <h1 className="h3 fw-bold text-white mb-1">{user.displayName}</h1>
                  <p className="text-white-50 small mb-0">{user.email}</p>
                </div>
              </div>
            </div>
            <div className="col-lg-4">
              <div className="d-flex justify-content-lg-end">
                <div
                  className="rounded-4 p-4 text-center"
                  style={{ background: "rgba(255,255,255,0.1)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.2)" }}
                >
                  <div className="fs-2 fw-bold text-white">{totalPoints}</div>
                  <div className="text-white-50 small">Total Points</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Body */}
      <div className="container py-4">
        {/* Stats Row */}
        <div className="row g-4 mb-4">
          <div className="col-md-3 col-6">
            <div className="card border-0 shadow-sm rounded-4 p-3 h-100">
              <div className="d-flex align-items-center gap-3">
                <div className="rounded-3 p-2 bg-success-subtle text-success">
                  <i className="bi bi-check2-circle fs-4"></i>
                </div>
                <div>
                  <div className="fs-5 fw-bold">{completedCount}/{totalAlgorithms}</div>
                  <div className="text-muted small">Algorithms</div>
                </div>
              </div>
            </div>
          </div>
          <div className="col-md-3 col-6">
            <div className="card border-0 shadow-sm rounded-4 p-3 h-100">
              <div className="d-flex align-items-center gap-3">
                <div className="rounded-3 p-2 bg-primary-subtle text-primary">
                  <i className="bi bi-trophy fs-4"></i>
                </div>
                <div>
                  <div className="fs-5 fw-bold">{challengeCount}</div>
                  <div className="text-muted small">Challenges</div>
                </div>
              </div>
            </div>
          </div>
          <div className="col-md-3 col-6">
            <div className="card border-0 shadow-sm rounded-4 p-3 h-100">
              <div className="d-flex align-items-center gap-3">
                <div className="rounded-3 p-2 bg-warning-subtle text-warning">
                  <i className="bi bi-lightning-charge fs-4"></i>
                </div>
                <div>
                  <div className="fs-5 fw-bold">{completionPercent}%</div>
                  <div className="text-muted small">Progress</div>
                </div>
              </div>
            </div>
          </div>
          <div className="col-md-3 col-6">
            <div className="card border-0 shadow-sm rounded-4 p-3 h-100">
              <div className="d-flex align-items-center gap-3">
                <div className="rounded-3 p-2 bg-info-subtle text-info">
                  <i className="bi bi-fire fs-4"></i>
                </div>
                <div>
                  <div className="fs-5 fw-bold">{level}</div>
                  <div className="text-muted small">Level</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <span className="fw-semibold">Overall Completion</span>
            <span className="text-muted small">{completionPercent}%</span>
          </div>
          <div className="progress" style={{ height: "12px" }}>
            <div
              className="progress-bar bg-primary"
              role="progressbar"
              style={{ width: `${completionPercent}%` }}
            ></div>
          </div>
        </div>

        {/* Algorithm Progress Grid */}
        <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
          <h6 className="fw-semibold mb-4">Algorithm Progress</h6>
          <div className="row g-3">
            {allAlgorithms.map((algo) => {
              const isCompleted = completedAlgorithms.includes(algo.id);
              return (
                <div key={algo.id} className="col-md-4 col-lg-3">
                  <div
                    className={`card h-100 border-0 rounded-4 p-3 text-center ${
                      isCompleted ? "bg-success bg-opacity-10" : "bg-light"
                    }`}
                  >
                    <i
                      className={`bi ${
                        isCompleted ? "bi-check-circle-fill text-success" : "bi-lock-fill text-muted"
                      } fs-3 mb-2`}
                    ></i>
                    <h6 className="fw-bold mb-1">{algo.name}</h6>
                    <span
                      className={`badge ${
                        isCompleted ? "bg-success text-white" : "bg-secondary"
                      } mb-2`}
                    >
                      {isCompleted ? "Completed" : "Not Completed"}
                    </span>
                    <Link
                      href={`/learn/${algo.id}`}
                      className="btn btn-sm btn-outline-primary rounded-pill"
                    >
                      {isCompleted ? "Review" : "Start"}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Challenges CTA */}
        <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
          <div className="row align-items-center">
            <div className="col-md-8">
              <h6 className="fw-semibold mb-2">Cryptographic Challenges</h6>
              <p className="text-muted small mb-0">
                Solve puzzles to earn points and improve your skills.
              </p>
            </div>
            <div className="col-md-4 text-md-end mt-3 mt-md-0">
              <Link
                href="/challenges"
                className="btn btn-primary rounded-pill px-4"
              >
                View Challenges
              </Link>
            </div>
          </div>
        </div>

        {/* Achievements */}
        <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
          <h6 className="fw-semibold mb-3">Achievements</h6>
          <div className="row g-2">
            {achievements.map((ach, idx) => (
              <div key={idx} className="col-12 col-sm-6">
                <div className={`rounded-3 p-2 d-flex align-items-center gap-2 ${ach.unlocked ? "bg-light" : "bg-light opacity-50"}`}>
                  <i className={`${ach.icon} fs-5 ${ach.unlocked ? "text-success" : "text-muted"}`}></i>
                  <div>
                    <div className="small fw-bold">{ach.title}</div>
                    <div className="text-muted" style={{ fontSize: "0.7rem" }}>{ach.description}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Inline navigation */}
        <div className="d-flex flex-wrap gap-3">
          <Link href="/learn" className="text-decoration-none small fw-semibold text-primary">
            Browse algorithms
          </Link>
          <Link href="/challenges" className="text-decoration-none small fw-semibold text-primary">
            View challenges
          </Link>
        </div>
      </div>
    </div>
  );
}
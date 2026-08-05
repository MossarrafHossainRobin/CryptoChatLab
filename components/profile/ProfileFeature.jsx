"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  Clock3,
  Flame,
  KeyRound,
  LockKeyhole,
  MessageCircle,
  ShieldCheck,
  Trophy,
  UserRound,
} from "lucide-react";
import {
  doc,
  onSnapshot,
} from "firebase/firestore";

import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase";

function getDisplayName(user) {
  return (
    user?.displayName ||
    user?.email?.split("@")[0] ||
    "Learner"
  );
}

function getInitials(user) {
  return getDisplayName(user)
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function formatDate(value) {
  if (!value) return "Not available";

  try {
    if (typeof value?.toDate === "function") {
      return value.toDate().toLocaleString();
    }

    return new Date(value).toLocaleString();
  } catch {
    return "Not available";
  }
}

function StatCard({
  icon: Icon,
  title,
  value,
  description,
}) {
  return (
    <article className="card h-100 rounded-4 border-success-subtle shadow-sm">
      <div className="card-body p-4">
        <div className="d-flex align-items-start gap-3">
          <div className="d-flex h-12 w-12 shrink-0 align-items-center justify-content-center rounded-3 bg-success text-white">
            <Icon size={23} />
          </div>

          <div>
            <p className="mb-1 small fw-bold text-secondary">
              {title}
            </p>

            <h2 className="mb-1 h3 fw-bold text-black">
              {value}
            </h2>

            <p className="mb-0 small text-secondary">
              {description}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function ProfileFeature() {
  const { user } = useAuth();

  const [userState, setUserState] = useState(null);
  const [challengeProgress, setChallengeProgress] =
    useState(null);
  const [presence, setPresence] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?.uid) return undefined;

    const unsubscribeUserState = onSnapshot(
      doc(db, "userStates", user.uid),
      (snapshot) => {
        setUserState(
          snapshot.exists()
            ? snapshot.data()
            : null
        );
      },
      (snapshotError) => {
        console.error(
          "User state listener error:",
          snapshotError
        );

        setError(
          "Your saved learning state could not be loaded."
        );
      }
    );

    const unsubscribeChallengeProgress = onSnapshot(
      doc(db, "challengeProgress", user.uid),
      (snapshot) => {
        setChallengeProgress(
          snapshot.exists()
            ? snapshot.data()
            : null
        );
      },
      (snapshotError) => {
        console.error(
          "Challenge progress listener error:",
          snapshotError
        );

        setError(
          "Your challenge progress could not be loaded."
        );
      }
    );

    const unsubscribePresence = onSnapshot(
      doc(db, "presence", user.uid),
      (snapshot) => {
        setPresence(
          snapshot.exists()
            ? snapshot.data()
            : null
        );
      },
      (snapshotError) => {
        console.error(
          "Presence listener error:",
          snapshotError
        );
      }
    );

    return () => {
      unsubscribeUserState();
      unsubscribeChallengeProgress();
      unsubscribePresence();
    };
  }, [user?.uid]);

  const completedChallenges = useMemo(() => {
    const completed =
      challengeProgress?.completed || {};

    return Object.values(completed);
  }, [challengeProgress]);

  const completedAlgorithms = useMemo(() => {
    const progress = userState?.progress || {};

    return Object.entries(progress)
      .filter(([, value]) => {
        if (typeof value === "boolean") {
          return value;
        }

        if (
          value &&
          typeof value === "object"
        ) {
          return (
            value.completed === true ||
            value.status === "completed"
          );
        }

        return false;
      })
      .map(([algorithmId]) => algorithmId);
  }, [userState]);

  const totalPoints = useMemo(() => {
    return completedChallenges.reduce(
      (total, item) =>
        total + Number(item?.points || 0),
      0
    );
  }, [completedChallenges]);

  const displayName = getDisplayName(user);

  return (
    <main className="min-h-screen bg-white text-black">
      <section className="border-bottom border-success-subtle bg-success text-white">
        <div className="container py-5">
          <div className="row align-items-center g-4">
            <div className="col-lg-8">
              <div className="d-flex flex-column flex-sm-row align-items-sm-center gap-4">
                {user?.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={displayName}
                    className="h-24 w-24 rounded-circle border border-4 border-white object-cover shadow"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="d-flex h-24 w-24 align-items-center justify-content-center rounded-circle border border-4 border-white bg-black fs-3 fw-bold text-white shadow">
                    {getInitials(user)}
                  </div>
                )}

                <div>
                  <div className="mb-2 d-inline-flex align-items-center gap-2 rounded-pill bg-white bg-opacity-10 px-3 py-2 small fw-bold">
                    <ShieldCheck size={17} />
                    Student account
                  </div>

                  <h1 className="mb-2 display-6 fw-bold">
                    {displayName}
                  </h1>

                  <p className="mb-0 text-white-50">
                    {user?.email}
                  </p>
                </div>
              </div>
            </div>

            <div className="col-lg-4">
              <div className="rounded-4 border border-white border-opacity-25 bg-black bg-opacity-25 p-4">
                <div className="d-flex align-items-center gap-3">
                  <div className="d-flex h-12 w-12 align-items-center justify-content-center rounded-circle bg-white text-success">
                    <UserRound size={23} />
                  </div>

                  <div>
                    <p className="mb-1 small text-white-50">
                      Account status
                    </p>

                    <p className="mb-0 fw-bold">
                      {presence?.state === "online"
                        ? "Online"
                        : "Active learner"}
                    </p>
                  </div>
                </div>

                <p className="mb-0 mt-3 small text-white-50">
                  Last active:{" "}
                  {formatDate(
                    presence?.lastActiveAt
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container py-5">
        {error && (
          <div className="alert alert-warning rounded-3">
            {error}
          </div>
        )}

        <div className="row g-4">
          <div className="col-sm-6 col-xl-3">
            <StatCard
              icon={BookOpen}
              title="Algorithms completed"
              value={completedAlgorithms.length}
              description="Saved algorithm learning progress"
            />
          </div>

          <div className="col-sm-6 col-xl-3">
            <StatCard
              icon={Trophy}
              title="Challenges solved"
              value={completedChallenges.length}
              description="Correct answers saved in Firestore"
            />
          </div>

          <div className="col-sm-6 col-xl-3">
            <StatCard
              icon={Flame}
              title="Total points"
              value={totalPoints}
              description="Points earned from challenges"
            />
          </div>

          <div className="col-sm-6 col-xl-3">
            <StatCard
              icon={KeyRound}
              title="Selected algorithm"
              value={
                userState?.selectedAlgorithm ||
                "Caesar"
              }
              description="Your most recently selected cipher"
            />
          </div>
        </div>

        <div className="row g-4 mt-1">
          <div className="col-lg-7">
            <section className="card h-100 rounded-4 border-success-subtle shadow-sm">
              <div className="card-body p-4">
                <div className="mb-4 d-flex align-items-center justify-content-between gap-3">
                  <div>
                    <h2 className="mb-1 h4 fw-bold">
                      Learning progress
                    </h2>

                    <p className="mb-0 text-secondary">
                      Your completed cryptography activities
                    </p>
                  </div>

                  <BookOpen
                    size={24}
                    className="text-success"
                  />
                </div>

                {completedAlgorithms.length === 0 ? (
                  <div className="rounded-4 bg-success-subtle p-4 text-center">
                    <div className="mx-auto d-flex h-14 w-14 align-items-center justify-content-center rounded-circle bg-success text-white">
                      <BookOpen size={25} />
                    </div>

                    <h3 className="mt-3 h5 fw-bold">
                      No completed algorithms yet
                    </h3>

                    <p className="mb-3 text-secondary">
                      Open the algorithm laboratory and
                      complete your first simulation.
                    </p>

                    <Link
                      href="/algorithm"
                      className="btn btn-success rounded-3 fw-bold"
                    >
                      Explore algorithms
                    </Link>
                  </div>
                ) : (
                  <div className="d-grid gap-3">
                    {completedAlgorithms.map(
                      (algorithmId) => (
                        <div
                          key={algorithmId}
                          className="d-flex align-items-center justify-content-between rounded-3 border border-success-subtle p-3"
                        >
                          <div className="d-flex align-items-center gap-3">
                            <CheckCircle2
                              size={21}
                              className="text-success"
                            />

                            <span className="fw-bold text-capitalize">
                              {algorithmId.replaceAll(
                                "-",
                                " "
                              )}
                            </span>
                          </div>

                          <Link
                            href={`/algorithm/${algorithmId}`}
                            className="text-decoration-none small fw-bold text-success"
                          >
                            Review
                          </Link>
                        </div>
                      )
                    )}
                  </div>
                )}
              </div>
            </section>
          </div>

          <div className="col-lg-5">
            <section className="card h-100 rounded-4 border-success-subtle shadow-sm">
              <div className="card-body p-4">
                <div className="mb-4 d-flex align-items-center justify-content-between gap-3">
                  <div>
                    <h2 className="mb-1 h4 fw-bold">
                      Challenge history
                    </h2>

                    <p className="mb-0 text-secondary">
                      Recently solved practice problems
                    </p>
                  </div>

                  <Trophy
                    size={24}
                    className="text-success"
                  />
                </div>

                {completedChallenges.length === 0 ? (
                  <div className="rounded-4 bg-success-subtle p-4 text-center">
                    <div className="mx-auto d-flex h-14 w-14 align-items-center justify-content-center rounded-circle bg-success text-white">
                      <Trophy size={25} />
                    </div>

                    <h3 className="mt-3 h5 fw-bold">
                      No solved challenges yet
                    </h3>

                    <p className="mb-3 text-secondary">
                      Complete a challenge to see it here.
                    </p>

                    <Link
                      href="/challenges"
                      className="btn btn-success rounded-3 fw-bold"
                    >
                      Open challenges
                    </Link>
                  </div>
                ) : (
                  <div className="d-grid gap-3">
                    {completedChallenges
                      .slice(0, 6)
                      .map((challenge) => (
                        <div
                          key={
                            challenge.challengeId ||
                            challenge.title
                          }
                          className="rounded-3 border border-success-subtle p-3"
                        >
                          <div className="d-flex align-items-start justify-content-between gap-3">
                            <div>
                              <p className="mb-1 fw-bold">
                                {challenge.title ||
                                  challenge.challengeId}
                              </p>

                              <p className="mb-0 small text-secondary">
                                {challenge.category ||
                                  "Cryptography"}
                              </p>
                            </div>

                            <span className="badge rounded-pill bg-success">
                              {challenge.points || 0} pts
                            </span>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>

        <div className="row g-4 mt-1">
          <div className="col-lg-6">
            <section className="card rounded-4 border-success-subtle shadow-sm">
              <div className="card-body p-4">
                <h2 className="mb-4 h4 fw-bold">
                  Account information
                </h2>

                <div className="d-grid gap-3">
                  <div className="d-flex align-items-center justify-content-between gap-3 rounded-3 bg-success-subtle p-3">
                    <span className="text-secondary">
                      Email
                    </span>

                    <strong className="text-break text-end">
                      {user?.email || "Not available"}
                    </strong>
                  </div>

                  <div className="d-flex align-items-center justify-content-between gap-3 rounded-3 bg-success-subtle p-3">
                    <span className="text-secondary">
                      Login provider
                    </span>

                    <strong>
                      {user?.providerData?.[0]
                        ?.providerId ===
                      "google.com"
                        ? "Google"
                        : "Email and password"}
                    </strong>
                  </div>

                  <div className="d-flex align-items-center justify-content-between gap-3 rounded-3 bg-success-subtle p-3">
                    <span className="text-secondary">
                      Account created
                    </span>

                    <strong className="text-end">
                      {user?.metadata?.creationTime ||
                        "Not available"}
                    </strong>
                  </div>
                </div>
              </div>
            </section>
          </div>

          <div className="col-lg-6">
            <section className="card rounded-4 border-success-subtle shadow-sm">
              <div className="card-body p-4">
                <h2 className="mb-4 h4 fw-bold">
                  Quick actions
                </h2>

                <div className="d-grid gap-3">
                  <Link
                    href="/chat"
                    className="btn btn-success d-flex align-items-center justify-content-between rounded-3 px-4 py-3 fw-bold"
                  >
                    <span className="d-flex align-items-center gap-2">
                      <MessageCircle size={19} />
                      Open Messenger
                    </span>

                    <span>→</span>
                  </Link>

                  <Link
                    href="/algorithm"
                    className="btn btn-outline-success d-flex align-items-center justify-content-between rounded-3 px-4 py-3 fw-bold"
                  >
                    <span className="d-flex align-items-center gap-2">
                      <LockKeyhole size={19} />
                      Open Algorithm Lab
                    </span>

                    <span>→</span>
                  </Link>

                  <Link
                    href="/challenges"
                    className="btn btn-outline-dark d-flex align-items-center justify-content-between rounded-3 px-4 py-3 fw-bold"
                  >
                    <span className="d-flex align-items-center gap-2">
                      <Trophy size={19} />
                      Solve Challenges
                    </span>

                    <span>→</span>
                  </Link>
                </div>

                <div className="mt-4 d-flex align-items-start gap-3 rounded-3 bg-success-subtle p-3">
                  <Clock3
                    size={20}
                    className="mt-1 shrink-0 text-success"
                  />

                  <div>
                    <p className="mb-1 fw-bold">
                      Saved automatically
                    </p>

                    <p className="mb-0 small text-secondary">
                      Your profile, progress and challenge
                      activity are stored in Cloud Firestore.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </section>
    </main>
  );
}
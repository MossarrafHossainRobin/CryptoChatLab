"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { getUserProgress, signInWithGoogle, signInWithEmail, signUpWithEmail } from "@/lib/firebase";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const { user, loading } = useAuth();
  const [progress, setProgress] = useState({ points: 0, completedAlgorithms: [] });
  const [progressLoading, setProgressLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setProgressLoading(true);
      getUserProgress(user.uid)
        .then((prog) => setProgress(prog))
        .catch(() => setProgress({ points: 0, completedAlgorithms: [] }))
        .finally(() => setProgressLoading(false));
    }
  }, [user]);

  if (loading || progressLoading) {
    return (
      <div className="d-flex align-items-center justify-content-center min-vh-100 bg-light">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-white">
      {user ? (
        <UserDashboard user={user} progress={progress} />
      ) : (
        <LoginSection />
      )}
    </main>
  );
}

/* ------------------------- Direct Login Component (from app/login) ------------------------- */

function LoginSection() {
  const router = useRouter();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleGoogleSignIn = async () => {
    setError("");
    setSubmitting(true);
    try {
      await signInWithGoogle();
      router.replace("/");
    } catch (err) {
      setError(
        err.message?.includes("popup-closed")
          ? "Google sign-in popup was closed. Please try again."
          : "Failed to sign in with Google."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (isSignUp) {
        if (!name.trim()) {
          setError("Please enter your name.");
          setSubmitting(false);
          return;
        }
        await signUpWithEmail(email, password, name);
      } else {
        await signInWithEmail(email, password);
      }
      router.replace("/");
    } catch (err) {
      setError(
        err.code === "auth/user-not-found"
          ? "No account found with this email."
          : err.code === "auth/wrong-password"
          ? "Incorrect password."
          : err.code === "auth/email-already-in-use"
          ? "Email already in use. Please sign in instead."
          : err.code === "auth/weak-password"
          ? "Password should be at least 6 characters."
          : "Authentication failed. Please check your credentials."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <div className="container-fluid vh-100 p-0">
        <div className="row g-0 h-100">
          {/* Left Branding Panel */}
          <div className="col-lg-6 d-none d-lg-flex brand-panel">
            <div className="brand-content text-white p-5">
              <div className="brand-logo mb-4">
                <span className="shield-icon">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M12 2L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-3z"
                      fill="currentColor"
                    />
                  </svg>
                </span>
              </div>
              <h1 className="display-4 fw-bold mb-3">CipherLab</h1>
              <p className="lead mb-4">Interactive Cryptography Learning Platform</p>
              <div className="feature-list">
                <div className="feature-item">
                  <i className="bi bi-shield-lock me-2"></i> End-to-end encrypted chat
                </div>
                <div className="feature-item">
                  <i className="bi bi-book me-2"></i> Learn classic & modern ciphers
                </div>
                <div className="feature-item">
                  <i className="bi bi-trophy me-2"></i> Hands-on challenges
                </div>
              </div>
            </div>
            <div className="brand-backdrop"></div>
          </div>

          {/* Right Form Panel */}
          <div className="col-12 col-lg-6 form-panel">
            <div className="form-container mx-auto">
              <div className="mobile-brand d-lg-none text-center mb-4">
                <span className="shield-icon-mobile">
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M12 2L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-3z"
                      fill="currentColor"
                    />
                  </svg>
                </span>
                <h2 className="fw-bold mt-2">CipherLab</h2>
              </div>

              <h2 className="fw-bold mb-1 text-center">
                {isSignUp ? "Create Account" : "Welcome back"}
              </h2>
              <p className="text-muted text-center mb-4">
                {isSignUp ? "Start your cryptography journey" : "Sign in to continue learning"}
              </p>

              {/* Google One-Tap button */}
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={submitting}
                className="btn btn-light google-btn w-100 d-flex align-items-center justify-content-center gap-3 mb-3"
              >
                <svg width="20" height="20" viewBox="0 0 48 48">
                  <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" />
                  <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" />
                  <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
                  <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C36.83 40.201 44 35.583 44 24c0-1.341-.138-2.65-.389-3.917z" />
                </svg>
                <span className="fw-semibold">
                  {submitting ? "Signing in..." : "Continue with Google"}
                </span>
              </button>

              <div className="divider d-flex align-items-center my-4">
                <span className="line"></span>
                <span className="px-3 text-muted small">or</span>
                <span className="line"></span>
              </div>

              <form onSubmit={handleEmailAuth}>
                {isSignUp && (
                  <div className="mb-3">
                    <label className="form-label">Full Name</label>
                    <input
                      type="text"
                      className="form-control form-control-lg"
                      placeholder="John Doe"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                )}
                <div className="mb-3">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="form-control form-control-lg"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="form-label">Password</label>
                  <input
                    type="password"
                    className="form-control form-control-lg"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                </div>

                {error && (
                  <div className="alert alert-danger py-2 small" role="alert">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="btn btn-primary btn-lg w-100 mb-3"
                  disabled={submitting}
                >
                  {submitting ? "Please wait..." : isSignUp ? "Create Account" : "Sign In"}
                </button>
              </form>

              <p className="text-center mb-0">
                {isSignUp ? (
                  <>
                    Already have an account?{" "}
                    <a
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        setIsSignUp(false);
                        setError("");
                      }}
                      className="text-decoration-none"
                    >
                      Sign In
                    </a>
                  </>
                ) : (
                  <>
                    New to CipherLab?{" "}
                    <a
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        setIsSignUp(true);
                        setError("");
                      }}
                      className="text-decoration-none"
                    >
                      Create an account
                    </a>
                  </>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .login-page {
          min-height: 100vh;
          background: #fff;
        }
        .brand-panel {
          position: relative;
          background: linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%);
          overflow: hidden;
        }
        .brand-backdrop {
          position: absolute;
          top: -50%;
          right: -20%;
          width: 600px;
          height: 600px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 50%;
          pointer-events: none;
        }
        .brand-content {
          position: relative;
          z-index: 1;
          height: 100%;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }
        .shield-icon,
        .shield-icon-mobile {
          color: #fff;
        }
        .feature-list {
          margin-top: 1.5rem;
        }
        .feature-item {
          display: flex;
          align-items: center;
          font-size: 1.1rem;
          margin-bottom: 0.75rem;
          opacity: 0.9;
        }
        .feature-item i {
          font-size: 1.4rem;
        }
        .form-panel {
          display: flex;
          align-items: center;
          justify-content: center;
          background: #fff;
        }
        .form-container {
          width: 100%;
          max-width: 420px;
          padding: 2rem 1.5rem;
        }
        .google-btn {
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          padding: 0.75rem 1.25rem;
          transition: all 0.2s;
        }
        .google-btn:hover {
          background: #f9fafb;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }
        .divider .line {
          flex: 1;
          height: 1px;
          background: #e5e7eb;
        }
        .btn-primary {
          background-color: #2563eb;
          border-color: #2563eb;
        }
        .btn-primary:hover {
          background-color: #1d4ed8;
          border-color: #1d4ed8;
        }
        .form-control:focus {
          border-color: #2563eb;
          box-shadow: 0 0 0 0.2rem rgba(37, 99, 235, 0.25);
        }
      `}</style>
    </div>
  );
}

/* ------------------------- User Dashboard (Logged In) ------------------------- */

function UserDashboard({ user, progress }) {
  const totalAlgorithms = 8;
  const completedCount = progress.completedAlgorithms?.length || 0;
  const totalPoints = progress.points || 0;
  const completionPercent = Math.round((completedCount / totalAlgorithms) * 100);

  return (
    <section className="container py-5">
      <div className="text-center mb-5">
        <img
          src={user.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.displayName || "User")}`}
          alt={user.displayName}
          className="rounded-circle mb-3"
          width="80"
          height="80"
        />
        <h1 className="display-5 fw-bold">Welcome back, {user.displayName}</h1>
        <p className="text-muted lead">Your cryptography journey continues.</p>
      </div>

      <div className="row g-4 justify-content-center mb-5">
        <div className="col-md-4">
          <div className="card border-0 shadow-sm rounded-4 p-4 text-center">
            <i className="bi bi-star-fill fs-1 text-warning mb-3"></i>
            <h3 className="fw-bold">{totalPoints}</h3>
            <p className="text-muted mb-0">Total Points</p>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card border-0 shadow-sm rounded-4 p-4 text-center">
            <i className="bi bi-check-circle-fill fs-1 text-success mb-3"></i>
            <h3 className="fw-bold">{completedCount}/{totalAlgorithms}</h3>
            <p className="text-muted mb-0">Algorithms Completed</p>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card border-0 shadow-sm rounded-4 p-4 text-center">
            <i className="bi bi-trophy-fill fs-1 text-primary mb-3"></i>
            <h3 className="fw-bold">{totalPoints}</h3>
            <p className="text-muted mb-0">Challenges Solved</p>
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-sm rounded-4 p-4 mb-5">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <h5 className="fw-bold mb-0">Overall Progress</h5>
          <span className="text-muted">{completionPercent}%</span>
        </div>
        <div className="progress" style={{ height: "20px" }}>
          <div
            className="progress-bar bg-primary"
            role="progressbar"
            style={{ width: `${completionPercent}%` }}
          ></div>
        </div>
      </div>

      <div className="mb-5">
        <h3 className="fw-bold mb-4">Recently Completed</h3>
        {progress.completedAlgorithms?.length ? (
          <div className="row g-3">
            {progress.completedAlgorithms.map((algo) => (
              <div key={algo} className="col-md-4 col-lg-3">
                <div className="card border-0 shadow-sm rounded-4 p-3 text-center">
                  <i className="bi bi-lock-fill fs-3 text-primary mb-2"></i>
                  <h5 className="fw-bold mb-1">{algo}</h5>
                  <span className="badge bg-success">Completed</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted">No completed algorithms yet. Start learning!</p>
        )}
      </div>

      <div className="text-center">
        <Link href="/learn" className="btn btn-primary btn-lg rounded-pill px-5 me-3">
          Continue Learning
        </Link>
        <Link href="/challenges" className="btn btn-outline-primary btn-lg rounded-pill px-5">
          Take a Challenge
        </Link>
      </div>
    </section>
  );
}
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LoaderCircle,
  LockKeyhole,
  LogIn,
  ShieldCheck,
} from "lucide-react";

import { useAuth } from "@/contexts/AuthContext";

export default function ProtectedPage({
  children,
  title = "Login required",
  description = "Please log in to access this section.",
}) {
  const pathname = usePathname();
  const { user, loading, authLoading } = useAuth();

  const isLoading = loading ?? authLoading ?? false;

  if (isLoading) {
    return (
      <main className="d-flex min-vh-100 align-items-center justify-content-center bg-white px-3">
        <div className="text-center">
          <div className="mx-auto d-flex h-16 w-16 align-items-center justify-content-center rounded-circle bg-green-50 text-green-700">
            <LoaderCircle
              size={30}
              className="animate-spin"
            />
          </div>

          <h1 className="mt-4 h4 fw-bold text-black">
            Checking your account
          </h1>

          <p className="mb-0 text-secondary">
            Please wait a moment.
          </p>
        </div>
      </main>
    );
  }

  if (!user) {
    const loginUrl = `/login?redirect=${encodeURIComponent(
      pathname
    )}`;

    return (
      <main className="container py-5">
        <section className="mx-auto mt-lg-5 max-w-2xl overflow-hidden rounded-4 border border-success-subtle bg-white shadow-sm">
          <div className="bg-success px-4 py-5 text-center text-white">
            <div className="mx-auto d-flex h-16 w-16 align-items-center justify-content-center rounded-circle bg-white text-success">
              <LockKeyhole size={30} />
            </div>

            <h1 className="mt-4 h2 fw-bold">
              {title}
            </h1>

            <p className="mx-auto mb-0 mt-3 max-w-lg text-white-50">
              {description}
            </p>
          </div>

          <div className="p-4 p-md-5 text-center">
            <div className="mb-4 d-flex align-items-center justify-content-center gap-2 text-success">
              <ShieldCheck size={20} />

              <span className="fw-bold">
                Your learning data will be saved securely
              </span>
            </div>

            <Link
              href={loginUrl}
              className="btn btn-success d-inline-flex align-items-center justify-content-center gap-2 rounded-3 px-4 py-3 fw-bold"
            >
              <LogIn size={19} />
              Continue with login
            </Link>

            <div className="mt-3">
              <Link
                href="/"
                className="text-decoration-none fw-semibold text-success"
              >
                Return to home
              </Link>
            </div>
          </div>
        </section>
      </main>
    );
  }

  return children;
}
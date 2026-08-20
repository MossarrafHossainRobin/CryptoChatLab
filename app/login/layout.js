"use client";

import { AuthProvider } from "./AuthContext";

export default function LoginLayout({ children }) {
  return (
    <AuthProvider>
      {children}
    </AuthProvider>
  );
}
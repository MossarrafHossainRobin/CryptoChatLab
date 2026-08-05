import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";

import NavbarLayout from "@/components/Navbar/NavbarLayout";
import { AppStateProvider } from "@/contexts/AppStateContext";
import { AuthProvider } from "@/contexts/AuthContext";

export const metadata = {
  title: {
    default: "CryptoChat Lab",
    template: "%s | CryptoChat Lab",
  },
  description:
    "Interactive cryptography learning, simulation and real-time encrypted messaging platform.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
    >
      <body className="min-h-screen bg-white text-black">
        <AuthProvider>
          <AppStateProvider>
            <NavbarLayout>
              {children}
            </NavbarLayout>
          </AppStateProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
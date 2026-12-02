"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";
import DownloadBanner from "./DownloadBanner";

export default function PageLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // Hide Navbar, Footer, and DownloadBanner on exact routes
  const exactHiddenRoutes = ["/privacy", "/terms", "/free-gst-invoice-generator"];

  // Hide Navbar, Footer, and DownloadBanner on all nested routes
  const hiddenPrefixes = [
    "/partner",
    "/business",
    "/docs",
    "/tools",
    "/login",
    "/signup",
    "/dashboard",
  ];

  const hideShell =
    exactHiddenRoutes.includes(pathname) ||
    hiddenPrefixes.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    );

  return (
    <>
      {!hideShell && <Navbar />}

      <div className="min-h-[calc(100vh-200px)]">{children}</div>

      {!hideShell && <Footer />}

      {/* Mobile-only DownloadBanner (< 768px) */}
      {!hideShell && (
        <div className="block md:hidden">
          <DownloadBanner />
        </div>
      )}
    </>
  );
}
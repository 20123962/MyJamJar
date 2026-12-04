
import Link from "next/link";
import Navigation from "./components/navigation";

import "./globals.css";

export const metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ),
  title: "API Integrated Next.js App",
  description: "A Next.js frontend for users, projects, and NASA API pages.",
  openGraph: {
    title: "MyJamJar NextJS Projects App",
    description: "A Next.js frontend for users, projects, and NASA API pages.",
    images: [
      {
        url: "/logo.png",
        width: 800,
        height: 600,
        alt: "App Logo",
      },
    ],
    siteName: "MyJamJar Next.js App",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen text-slate-950 antialiased">
        <header className="sticky top-0 z-20 border-b border-white/50 bg-white/70 backdrop-blur-xl">
          <div className="page-shell flex flex-wrap items-center justify-between gap-4 py-4 md:flex-nowrap md:gap-8">

            {/* Website logo and title */}
            <Link href="/" className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-600 text-sm font-bold text-white shadow-lg shadow-teal-950/15">
                AT3
              </span>

              <span>
                <span className="block text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">
                  NMTAFE Project
                </span>

                <span className="block text-lg font-semibold text-slate-950">
                  Next.js Frontend
                </span>
              </span>
            </Link>

            {/* Desktop and mobile navigation */}
            <div className="flex flex-1 justify-end">
              <Navigation />
            </div>

          </div>
        </header>

        {/* Main page content */}
        <main className="page-shell py-10 md:py-14">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-slate-200/70 bg-white/60 backdrop-blur-xl">
          <div className="page-shell py-6 text-center text-sm text-slate-500">
            © 2026 <strong className="text-slate-700">AT3 Next.js App</strong>.
          </div>
        </footer>
      </body>
    </html>
  );
}

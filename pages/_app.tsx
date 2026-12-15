import "../styles/globals.css";
import type { AppProps } from "next/app";
import { Inter, JetBrains_Mono } from "next/font/google";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

/** Small uppercase labels, indices, and timecodes */
const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  // Labels only: keep it off the critical path so Inter and the hero win
  preload: false,
});

export default function App({ Component, pageProps }: AppProps) {
  return (
    <div className={`${inter.variable} ${mono.variable} min-h-screen bg-canvas font-sans text-ink`}>
      {/* Expose the font variables on :root too, so <html>/<body> and portals resolve them. */}
      <style jsx global>{`
        :root {
          --font-inter: ${inter.style.fontFamily};
          --font-mono: ${mono.style.fontFamily};
        }
      `}</style>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <Component {...pageProps} />
    </div>
  );
}

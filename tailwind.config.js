/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    /** Theme strings (e.g. work cards) live here — must be scanned or utilities are purged */
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      /* Theme tokens from styles/globals.css — follow data-theme automatically. */
      colors: {
        canvas: 'rgb(var(--bg-rgb) / <alpha-value>)',
        ink: 'rgb(var(--fg-rgb) / <alpha-value>)',
        muted: 'rgb(var(--muted-rgb) / <alpha-value>)',
        accent: 'rgb(var(--accent-rgb) / <alpha-value>)',
        surface: 'rgb(var(--surface-rgb) / <alpha-value>)',
        line: 'var(--line)',
        'line-strong': 'var(--line-strong)',
      },
      borderRadius: {
        site: 'var(--radius)',
      },
      maxWidth: {
        page: '1200px',
        prose: '720px',
      },
      fontFamily: {
        // Inter (self-hosted via next/font in pages/_app.tsx). No Helvetica in the stack:
        // locally installed "Helvetica" families can resolve to condensed/black cuts.
        sans: [
          'var(--font-inter)',
          'system-ui',
          '-apple-system',
          '"Segoe UI"',
          'Roboto',
          'Arial',
          'sans-serif',
        ],
        mono: [
          'var(--font-mono)',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'monospace',
        ],
      },
    },
  },
  plugins: [],
}

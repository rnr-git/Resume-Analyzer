/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Poppins', 'Inter', 'sans-serif'],
      },
      colors: {
        neu: {
          bg: 'var(--bg)',
          surface: 'var(--surface)',
          light: 'var(--surface-light)',
          dark: 'var(--shadow-dark)',
          primary: 'var(--primary)',
          'primary-strong': 'var(--primary-strong)',
          focus: 'var(--focus-ring)',
          border: 'var(--border)',
          text: 'var(--text)',
          muted: 'var(--text-muted)',
          success: 'var(--success)',
          warning: 'var(--warning)',
          danger: 'var(--danger)',
        },
      },
      borderRadius: {
        'neu-sm': '12px',
        'neu-card': '20px',
        'neu-panel': '28px',
        'pill': '999px',
      },
      boxShadow: {
        'neu-1': 'var(--shadow-level-1)',
        'neu-2': 'var(--shadow-level-2)',
        'neu-3': 'var(--shadow-level-3)',
        'neu-inset': 'var(--shadow-inset)',
        'neu-focus': 'var(--shadow-focus)',
        'neu-mint': '0 6px 18px rgba(143, 227, 200, 0.55)',
      },
    },
  },
  plugins: [],
}

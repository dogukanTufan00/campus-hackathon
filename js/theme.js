// Design tokens for the whole app (owner: design).
// Pages use Tailwind classes like bg-indigo-600; here "indigo" is mapped to the brand color,
// so changing the palette below recolors every page without touching page files.
// Loaded right after the Tailwind CDN script on every page.

tailwind.config = {
  theme: {
    extend: {
      colors: {
        // Brand color scale. Replace these values to change the main color everywhere.
        indigo: {
          50: '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
};

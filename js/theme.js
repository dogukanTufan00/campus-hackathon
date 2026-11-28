// Design tokens for the whole app (owner: design).
// Pages use Tailwind classes like bg-indigo-600; here "indigo" is mapped to the brand color,
// so changing the palette below recolors every page without touching page files.
// Loaded right after the Tailwind CDN script on every page.
//
// Palette source: Pamukkale University corporate identity guide, "Logo renk değerleri" page
// (https://d.pau.edu.tr/b0ba7338, linked from https://www.pau.edu.tr/pau/tr/sayfa/kurumsal-kimlik):
//   Pantone 288 C  -> RGB 0, 66, 128  -> #004280  (navy, indigo-800 / brand-navy)
//   Pantone 285 C  -> RGB 0, 119, 190 -> #0077BE  (blue, indigo-600 / brand-blue)
// Only the colors are used: no university logo or name (the app is KampüsAsist for "Örnek Üniversitesi").
// The other steps of the scale are tints/shades derived from these two colors.

tailwind.config = {
  theme: {
    extend: {
      colors: {
        indigo: {
          50: '#eef6fc',
          100: '#d6eaf7',
          200: '#add5ef',
          300: '#7dbbe3',
          400: '#3f9bd3',
          500: '#1a88c9',
          600: '#0077be', // Pantone 285 C
          700: '#005c9f',
          800: '#004280', // Pantone 288 C
          900: '#00305e',
        },
        brand: {
          navy: '#004280',
          blue: '#0077be',
          sky: '#d6eaf7',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
};

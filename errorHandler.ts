@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  *, *::before, *::after {
    box-sizing: border-box;
  }

  html {
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  body {
    @apply text-steel-900 bg-steel-50;
  }

  /* Remove number input spinners */
  input[type="number"]::-webkit-inner-spin-button,
  input[type="number"]::-webkit-outer-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }
  input[type="number"] { -moz-appearance: textfield; }
}

@layer components {
  .btn-primary {
    @apply inline-flex items-center justify-center gap-2 px-4 py-2 bg-brand-600 text-white text-sm font-semibold rounded-lg hover:bg-brand-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed;
  }

  .btn-secondary {
    @apply inline-flex items-center justify-center gap-2 px-4 py-2 bg-white text-steel-700 text-sm font-medium rounded-lg border border-steel-200 hover:bg-steel-50 transition-colors;
  }

  .input {
    @apply w-full text-sm px-3 py-2 rounded border border-steel-200 bg-white focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent transition-colors;
  }

  .card {
    @apply bg-white rounded-lg border border-steel-100 shadow-card;
  }

  .badge {
    @apply inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium;
  }
}

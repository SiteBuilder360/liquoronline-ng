/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  safelist: [
    'bg-[#cbd8f7]',
    'bg-[#c0a483]',
    'text-[#c0a483]',
    'hover:text-[#c0a483]',
    'bg-[#6c8d7f]',
    'text-right',
    'text-xs',
    'h-12'
  ],
  theme: {
    extend: {
      colors: {
        primary: '#c0a483',
        secondary: '#3A5A40',
        dark: '#2C3B2D',
        light: '#F5F5F5',
        error: '#D62828',
        success: '#588157',
        warning: '#FCBF49',
        info: '#8ECAE6',
      },
      fontFamily: {
        sans: ['Marcellus', 'serif'],
      },
      boxShadow: {
        card: '0 2px 4px rgba(0, 0, 0, 0.05), 0 1px 2px rgba(0, 0, 0, 0.1)',
      },
      borderRadius: {
        'xl': '1rem',
      },
      spacing: {
        '128': '32rem',
      },
      gridTemplateColumns: {
        'auto-fit': 'repeat(auto-fit, minmax(250px, 1fr))',
        'auto-fill': 'repeat(auto-fill, minmax(250px, 1fr))',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.5s ease-in-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
      typography: {
        DEFAULT: {
          css: {
            color: '#333',
            a: {
              color: '#c0a483',
              '&:hover': {
                color: '#a88e6d',
              },
            },
            h1: {
              color: '#2C3B2D',
            },
            h2: {
              color: '#2C3B2D',
            },
            h3: {
              color: '#2C3B2D',
            },
            h4: {
              color: '#2C3B2D',
            },
          },
        },
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
    require('@tailwindcss/forms'),
    require('@tailwindcss/aspect-ratio'),
  ],
  mode: 'jit',
  future: {
    hoverOnlyWhenSupported: true,
  }
};

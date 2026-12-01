import type { Config } from 'tailwindcss';
import brand from './content/brand.json';

// Every colour is a CSS variable generated from content/brand.json (src/lib/theme.ts). Never hard-code a hex in a component.
const colors = Object.fromEntries(Object.keys(brand.colors).map((k) => [k, `rgb(var(--c-${k}) / <alpha-value>)`]));

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    screens: { xs: '400px', sm: '640px', md: '768px', lg: '1024px', xl: '1280px' },
    extend: {
      colors,
      fontFamily: { heading: ['var(--font-heading)'], body: ['var(--font-body)'] },
      // brand = cards and images; pill buttons and inputs are defined in globals.css. "arch" is the signature photo shape.
      borderRadius: { brand: 'var(--radius)', arch: '999px 999px var(--radius) var(--radius)' },
      maxWidth: { site: '78rem', prose: '42rem' },
      boxShadow: {
        soft: '0 1px 2px rgb(var(--c-navy) / 0.04), 0 10px 30px -18px rgb(var(--c-navy) / 0.22)',
        lift: '0 2px 6px rgb(var(--c-navy) / 0.06), 0 24px 48px -24px rgb(var(--c-primaryDeep) / 0.35)',
        glow: '0 10px 24px -10px rgb(var(--c-cta) / 0.65)',
      },
      keyframes: {
        'fade-up': { from: { opacity: '0', transform: 'translateY(16px)' }, to: { opacity: '1', transform: 'none' } },
        float: { '0%,100%': { transform: 'translate3d(0,0,0)' }, '50%': { transform: 'translate3d(0,-10px,0)' } },
        'spin-slow': { to: { transform: 'rotate(360deg)' } },
      },
      animation: {
        'fade-up': 'fade-up .6s cubic-bezier(.2,.7,.2,1) both',
        float: 'float 7s ease-in-out infinite',
        'spin-slow': 'spin-slow 60s linear infinite',
      },
    },
  },
  plugins: [],
};
export default config;

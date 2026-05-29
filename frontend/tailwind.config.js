export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui'],
        mono: ['JetBrains Mono', 'SFMono-Regular', 'Consolas', 'monospace']
      },
      colors: {
        ink: '#07090f',
        panel: '#0b0f18',
        panelLight: '#111827',
        line: '#1f2937',
        signal: '#6ee7b7',
        warn: '#fbbf24',
        danger: '#fb7185'
      },
      boxShadow: {
        glow: '0 0 32px rgba(110, 231, 183, 0.12)',
        insetLine: 'inset 0 1px 0 rgba(255,255,255,0.06)'
      }
    }
  },
  plugins: []
};

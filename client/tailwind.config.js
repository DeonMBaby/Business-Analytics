export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0f172a',
        mist: '#e2e8f0',
        mint: '#99f6e4',
        coral: '#fb7185',
        gold: '#facc15',
      },
      boxShadow: {
        panel: '0 20px 45px rgba(15, 23, 42, 0.24)',
      },
      backgroundImage: {
        'hero-mesh':
          'radial-gradient(circle at top left, rgba(34,197,94,0.18), transparent 30%), radial-gradient(circle at 80% 10%, rgba(251,113,133,0.18), transparent 24%), linear-gradient(135deg, #f8fafc 0%, #dbeafe 45%, #fef3c7 100%)',
      },
    },
  },
  plugins: [],
};


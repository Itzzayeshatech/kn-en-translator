# Kannada ⇄ English Translator

A high-performance, production-ready web application for bidirectional translation between Kannada and English.

## Features
- **Accurate Translation:** Powered by Google Translate technology.
- **Real-time UX:** Debounced input for instant results without lag.
- **Premium Design:** Glassmorphism UI with Dark/Light mode support.
- **Advanced Tools:** Speech-to-Text, Text-to-Speech, Copy/Swap/Clear.
- **History:** Local persistent history of recent translations.
- **Performance:** Backend caching and rate limiting.

## Quick Start

### Backend
```bash
cd server
npm install
node index.js
```

### Frontend
```bash
cd client
npm install
npm run dev
```

## Tech Stack
- **Frontend:** React, Vite, Framer Motion, Lucide Icons.
- **Backend:** Node.js, Express, Google-Translate-API-X.
- **Style:** Vanilla CSS with modern HSL variables.

## Scalability
The backend includes a `translationService.js` abstraction layer. To switch to the official Google Cloud Translation API, simply update the implementation in that file with your API key.
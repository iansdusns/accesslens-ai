AccessLens AI — Web Accessibility & Empathy Simulator

An AI-powered web accessibility auditor that goes beyond dry developer checklists by letting users see, hear, and auto-fix WCAG barriers in one click.

Live Demo

• Web App: [vercel.app](https://accesslens-pink.vercel.app/)
• Source Code: github.com

Key Features

• Live Empathy Vision Simulator: Toggle real-time optical filters across an interactive UI preview—including Standard Vision, Deuteranopia (Red-Green Color Blindness), Cataracts / Low-Contrast Blur, and Dyslexia-Friendly Reading Mode.
• Audio Screen-Reader Testing: Uses browser speech synthesis (window.speechSynthesis) to read aloud what a blind user actually hears before vs. after AI fixes.
• WCAG Accessibility Score & 1-Click AI Fixer: Flags screen-reader barriers, contrast failures, and cognitive complexity, generating copyable ARIA/HTML fixes and dynamically boosting the accessibility score in real time.

Tech Stack

• Frontend: React, TypeScript, Tailwind CSS, Vite, Lucide Icons
• AI & Audio: Google Gemini API, Web Speech API (speechSynthesis)
• Deployment: Vercel

Running Locally

1. Clone the repository:bash
git clone https://github.com
cd accesslens-ai
Use code with caution.
2. Install dependencies and start the dev server:bash
npm install --legacy-peer-deps
npm run dev
Use code with caution.

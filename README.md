# Dr. Doodle - AI Health Assistant

Dr. Doodle is an advanced multimodal health assistant powered by Google's Gemini 3 Pro. It simplifies medical jargon, analyzes prescriptions and lab reports, provides voice consultations, and manages a health wallet.

## Features

- **Multimodal Analysis**: Upload images (prescriptions, reports), audio (voice consults), or text.
- **Gemini 3 Pro Integration**: Uses the latest Gemini models for high-accuracy medical reasoning.
- **Interactive Dashboard**: Visualizes health plans, medications, and schedules.
- **Health Wallet**: Manages appointments, orders, reminders, and doctor contacts.
- **3D & Motion UI**: Immersive background and fluid animations using Three.js and Tailwind CSS.
- **Accessibility**: Voice-to-text input and text-to-speech output.

## Prerequisites

- Node.js (v18 or higher)
- A Google Gemini API Key (Get one at [aistudio.google.com](https://aistudiocdn.com/))

## 🚀 Running Locally

This project is built with React and TypeScript. We recommend using **Vite** for the best local development experience.

### 1. Scaffold the Project

```bash
# Create a new Vite project
npm create vite@latest dr-doodle -- --template react-ts

# Navigate to the directory
cd dr-doodle

# Install dependencies
npm install
```

### 2. Install Required Packages

Install the specific libraries used in this application:

```bash
npm install @google/genai lucide-react three
npm install -D @types/three autoprefixer postcss tailwindcss
```

### 3. Setup Tailwind CSS

Initialize Tailwind (or keep the CDN link in `index.html` for a quick start):

```bash
npx tailwindcss init -p
```

Update `tailwind.config.js`:

```javascript
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        nunito: ['Nunito', 'sans-serif'],
        inter: ['Inter', 'sans-serif'],
      },
      // ... Copy animation configs from the provided index.html script if moving away from CDN
    },
  },
  plugins: [],
}
```

### 4. Configure Environment Variables

The application expects the API key to be available via `process.env.API_KEY`.

1. Create a `.env` file in the root directory:
   ```env
   VITE_API_KEY=your_actual_gemini_api_key_here
   ```

2. Update `vite.config.ts` to expose this variable as `process.env.API_KEY` so you don't have to change the application code:

   ```typescript
   import { defineConfig, loadEnv } from 'vite'
   import react from '@vitejs/plugin-react'

   export default defineConfig(({ mode }) => {
     const env = loadEnv(mode, process.cwd(), '');
     return {
       plugins: [react()],
       define: {
         'process.env.API_KEY': JSON.stringify(env.VITE_API_KEY),
       },
     }
   })
   ```

### 5. Add Application Files

Copy the provided source files into your `src/` folder:
- `App.tsx`
- `types.ts`
- `components/` folder
- `services/` folder

Ensure your `index.html` imports `src/index.tsx` (or `main.tsx` if using default Vite naming).

### 6. Run the Dev Server

```bash
npm run dev
```

Open your browser to `http://localhost:5173`.

---

## 🌐 Deployment

You can deploy Dr. Doodle to any static hosting provider like Vercel, Netlify, or Firebase.

### Deploy to Vercel

1. **Push to GitHub**: Commit your code to a repository.
2. **Import Project**: Go to Vercel and import your repo.
3. **Environment Variables**:
   - Add a new environment variable named `VITE_API_KEY`.
   - Paste your Gemini API key as the value.
   - *Note*: Ensure your `vite.config.ts` (from Step 4) is committed so the build process maps this variable correctly.
4. **Deploy**: Click deploy. Vercel will build the project and provide a live URL.

## Security Note

For a production application, **never expose your API key** in client-side code. This project is a frontend-only demonstration. For a real-world deployment, you should proxy requests through a backend server (Node.js/Express, Next.js API Routes, or Cloud Functions) to keep your API key secret.

# ForceFit AI

Non-negotiable home fitness PWA: bodyweight + resistance bands, AI-generated circuits via NVIDIA NIM.

## Run

```bash
npm install
cp .env.example .env     # add your key from https://build.nvidia.com
npm run dev
```

Production: `npm run build && npm run preview` (service worker only registers in the built app).

## Structure

- `src/store.js` – Zustand store (persisted): profile, streak, Streak Shield, intensity.
- `src/db.js` – Dexie/IndexedDB workout history (offline).
- `src/lib/workoutEngine.js` – NVIDIA NIM call, JSON parsing, offline fallback circuit.
- `src/lib/intensity.js` – RPE feedback loop (target RPE 7-8: <=5 raises, >=9 lowers).
- `src/components/DailyCheckpoint.jsx` – the lock screen; the app only reaches the dashboard once today is logged.
- `src/components/WorkoutSession.jsx` – circuit runner with RPE capture after each exercise.

## Streak Shield

Starts at 100. Each missed day costs 34; a finished workout restores 25. At 0 the streak resets.

## Known limitations

- `VITE_NVIDIA_API_KEY` is bundled into the client. Use only for personal builds, or add a proxy.
- Dev uses a Vite proxy for CORS. In production the browser calls NVIDIA directly; if CORS blocks it, the app silently uses the offline circuit. A small proxy fixes this.
- Notifications are local only. Reminders when the app is closed need a push server with VAPID keys (and iOS requires the PWA installed to the Home Screen).
- A client-side lock is a nudge, not real enforcement; the user can clear site data.

## Install as an app

Installability needs HTTPS (or localhost) plus the manifest and service worker, which are already set up.

1. `npm run build` (set `VITE_NVIDIA_API_KEY` first; it is baked in at build time).
2. Deploy `dist/` to any HTTPS static host (Netlify, Vercel, Cloudflare Pages, GitHub Pages at the domain root). `public/_redirects` and `vercel.json` handle SPA routing.
3. Open the URL on your phone:
   - **Android/Chrome, desktop Chrome/Edge:** tap the in-app **Install** button (or the browser's install icon).
   - **iPhone/iPad (Safari):** Share, then **Add to Home Screen**. The app shows these steps itself.

Test locally: `npm run build && npm run preview -- --host`. Localhost counts as secure; to try on a phone, use a tunnel such as `cloudflared tunnel --url http://localhost:4173`.

## Profile and personalization

First launch runs a 4-step onboarding (name/age, goal/level/current activity, injuries/notes, session length/equipment/targets). The profile is stored in localStorage only and can be edited from the dashboard.

- `src/lib/profile.js` defines the profile, normalizes older saved profiles, and holds the injury avoid-lists.
- `buildPrompt()` in `workoutEngine.js` turns the profile into the AI prompt: goal-specific programming, session length, age/medical safety rules, equipment and focus areas.
- Privacy: the name is never sent to the API. Age, goal, level, limitations and the free-text note are.
- AI output is filtered against the reported limitations, and the offline fallback circuit uses the same profile.

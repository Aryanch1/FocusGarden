# FocusGarden

FocusGarden is a focus companion that makes steady work feel gentle
and visible. Start a timed focus session, and every completed session
grows a plant in your virtual garden. A simple task list keeps today
clear, a streak rewards showing up daily, and an AI focus coach
offers one short general productivity tip at a time.

Copyright (c) 2026 Aryanmouli Cherupalli

## Who it helps

Students, writers, developers and anyone who works in sittings:
people who want a calm way to start, a visible reward for finishing,
and a small daily rhythm instead of pressure.

## Features

- Timed focus sessions: 25, 50 and 90 minute presets plus a custom
  length, shown on a large circular timer dial.
- A virtual garden: each finished session grows a plant (sunflower,
  tulip, fern, rose and more), with minutes and date kept per plant.
- Tasks for today: a short finishable list; finishing a session on a
  picked task ticks it done for you.
- Focus streak and today totals: focus minutes today, sessions today
  and a day streak that grows one finished session at a time.
- AI focus coach: one short productivity tip based on task progress,
  focus minutes, streak and time of day, labelled LIVE AI when the
  hosted service answers and DEMO when the on-device coach answers.
- Accounts: Continue with Google, email sign up and log in with a
  forgot password flow, or continue without an account for the visit.
  Signed in users stay signed in, can edit their profile picture and
  display name, and keep their data under their own account only.
- Demo data: seeded demo tasks and 3 demo grown plants, labelled
  DEMO, clearable in Settings.
- History: finished sessions are saved for one tap reuse, with a
  clear history control in Settings. Timer choices start fresh every
  visit.

General productivity and wellness tips only, not medical advice.

## Live web app

Live link: added by the publishing run when the deploy lands.

## Design

Design source of truth: DESIGN.md in this repo (the Figma file is
created from it by the publishing run). Warm paper ground, deep
forest green and marigold, Poppins display type, a centred circular
timer dial, a top segmented control with no bottom tab bar, and a
sprout growing refresh motif. Responsive from small phones through
foldables and tablets to desktop widths.

## Run it

- Web: npm install, then npx expo start --web (or export with
  npx expo export --platform web).
- Android: Expo Go, or the preview APK build (eas.json, preview
  profile; GitHub Actions workflow in .github/workflows).
- iOS: Expo Go or the live web app from the same codebase.

## Tech stack

React Native, Expo, TypeScript, Expo Router, Reanimated, Firebase
Authentication and Firestore (per user data under users/{uid} with
owner only rules), Google Gemini (gemini-3.5-flash-lite) through a
Python serverless endpoint (api/coach.py) with the key held server
side only. When no key or project is configured, the app runs fully
in local and guest demo mode.

## Backend

Python (Vercel serverless, api/coach.py): POST /api/coach validates
its input (400 on bad input), answers 405 to GET, 501 when no
GEMINI_API_KEY is configured server side, and 200 with a live tip
when Gemini answers. The app falls back to its on-device demo coach
whenever the service does not answer, and labels that output DEMO.

## License

MIT License. Copyright (c) 2026 Aryanmouli Cherupalli. See LICENSE.

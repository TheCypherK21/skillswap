# SkillSwap

**A peer-to-peer campus skill exchange platform.** Students can teach skills they know, learn from other students, and exchange learning time through a credit-based marketplace.

> Teach one hour. Learn one hour.

## Features

- Marketplace with 12+ seeded skill offers, mentor discovery, search, category and level filters, sorting, and slot availability.
- Booking flow with slot selection, credit validation, booking limits, overlap prevention, and unique booking IDs.
- Credit wallet with transaction history, learner deductions, refunds, mentor earnings, escrow, and platform reserve accounting.
- Learner session management with cancellation, refund previews, completion status, and one-time ratings.
- Mentor desk for offer creation, future slot management, learner bookings, and session completion.
- Demo-member switching and confirmed demo reset.
- Browser persistence through `localStorage`.

## Technology stack

- React 18
- Vite 6
- JavaScript (ES modules)
- Tailwind CSS 3
- Lucide React
- Browser `localStorage` for demo persistence
- Vercel static hosting

## Run locally

Requirements: Node.js 18.18+ (Node 20 LTS recommended) and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Production build

```bash
npm run build
npm run preview
```

Vite writes the production site to `dist/`.

## Deploy to Vercel

This repository includes `vercel.json` configured for Vite:

- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`
- SPA fallback: requests are rewritten to `/index.html`

Import the GitHub repository in Vercel and deploy with these settings. No environment variables are required for the current frontend-only demo.

## Data and demo limitations

SkillSwap is currently a frontend-only demonstration. Data is stored in the visitor's own browser under the `skillswap_data_v2` localStorage key. It persists across refreshes in the same browser profile, but it is **not shared** between visitors, browsers, or devices. There is no authentication, remote database, or cross-device synchronization. Do not use real personal or financial information.

The application starts with fictional demo members and offers. Switching demo members changes the active identity within the local demo; it does not authenticate a real user.

## Project structure

```text
src/
  components/       Reusable UI and layout components
  context/          Central application state and operations
  data/             Seed members, offers, and demo state
  pages/            Dashboard, Marketplace, Wallet, My Sessions, Mentor Desk
  services/         Booking, marketplace, wallet, and accounting rules
  state/            Application reducer
  utils/            Date, ID, and localStorage helpers
```

## Business logic

Domain operations are centralized in `src/services/` and exposed through `src/context/AppContext.jsx`. The UI calls the existing service functions rather than duplicating booking, cancellation, completion, rating, offer validation, or wallet accounting rules.

## Before submission

1. Replace the roll-number placeholder in `src/components/layout/HeroHeader.jsx` with the correct participant roll number.
2. Run `npm install` and `npm run build` locally.
3. Test the deployed public URL in an incognito window and on a mobile viewport.
4. Confirm that the deployed demo does not require sign-in and that localStorage persists after refresh.

## License

Add the license required by your hackathon or institution before publishing if applicable.

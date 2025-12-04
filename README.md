# Night Fitness

Posture health app built for Decathlon Night Hackathon. Helps users learn correct exercise form to prevent injuries.

## Setup

```bash
npm install
npm run dev
```

## What it does

- **User questionnaire** - collects fitness level, sports, goals, injury history
- **Personalized exercises** - recommendations based on user profile
- **Visual guides** - step-by-step breakdowns with common mistakes and tips
- **Product links** - Decathlon gear recommendations for each exercise
- **Payments** - subscription system using Konnect Network (Tunisian gateway)

## Tech

- React + TypeScript
- Tailwind CSS
- Supabase (database + auth + edge functions)
- Vite

## Database tables

- `user_profiles` - questionnaire responses
- `exercises` - exercise library
- `exercise_instructions` - step-by-step guides
- `product_recommendations` - Decathlon products
- `subscription_plans` - pricing tiers (Free, Basic 15 TND, Premium 35 TND, Elite 75 TND)
- `user_subscriptions` - active subs
- `payments` - transaction history

## Deploy

```bash
npm run build
```

Upload `dist/` folder to Vercel, Netlify, or any static host.

For payments, add these to Supabase Edge Function secrets:
- `KONNECT_API_KEY`
- `KONNECT_WALLET_ID`
- `KONNECT_API_URL`

## Structure

```
src/
  components/  - UI components
  lib/        - Supabase client
  types/      - TypeScript types

supabase/
  migrations/ - database schema
  functions/  - payment edge functions
```

## Environment

```bash
VITE_SUPABASE_URL=your_url
VITE_SUPABASE_ANON_KEY=your_key
```

---

Decathlon Night Hackathon 2024

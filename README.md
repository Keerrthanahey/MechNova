# MechNova 2027 Website

Official event website for **MechNova – The Engineering Hackathon (New Year Edition)**, hosted by the ASME VIT Chennai Student Section on 8–9 January 2027 at VIT Chennai. The published schedule is 9:00 AM–4:00 PM on both days; the event does not include an overnight stay.

## Stack
- Next.js App Router + React + TypeScript
- Tailwind CSS and responsive custom CSS
- Next.js Route Handlers for backend APIs
- Unstop as the participant registration platform

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

## Configure Unstop registration
1. Publish the MechNova event on Unstop.
2. Copy the public event URL.
3. Set `NEXT_PUBLIC_UNSTOP_URL=https://unstop.com/...` in Vercel Project Settings → Environment Variables (and in `.env.local` for local testing).
4. Redeploy. The registration CTAs will point to the Unstop page and `/register` will redirect there.

Until the actual event URL is available, the site displays a registration placeholder. Do not publish a guessed Unstop URL.

## Backend endpoints
- `GET /api/health` – service health check.
- `GET /api/event` – public event details and configured registration URL.\n- `POST /api/contact` – validates and emails website enquiries through Resend (requires the three Resend/contact environment variables).
- `GET /register` – redirects to the configured Unstop event page; returns 503 if it has not been configured.

## Deploy to Vercel
Import this GitHub repository into Vercel, use the default Next.js settings, add `NEXT_PUBLIC_UNSTOP_URL`, then deploy. No database is required because Unstop manages participant registration and submissions.

## Before launch
Confirm the Unstop URL, team-size rules, eligibility, registration deadline, contact email/phone, prize details, exact venue instructions and sponsor acknowledgements with the organising team before publishing those details.

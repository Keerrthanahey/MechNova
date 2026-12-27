# MechNova 2027 Website

Official event website for **MechNova – The Engineering Hackathon (New Year Edition)**, hosted by the **ASME VIT Chennai Student Section** on 8–9 January 2027 at VIT Chennai.

## Confirmed event information
- Schedule: 9:00 AM–4:00 PM on both days; no overnight stay.
- 8 January: AB3 classrooms 201, 301 and 401.
- 9 January: Kamaraj Auditorium.
- Team size: 1–5 members.
- Eligibility: students from all colleges.
- Tracks: Machine Design & Mechanisms; Thermal & Energy Systems; Sustainable Energy & Materials; Robotics & Automation; Automobile Innovation.

## Stack
- Next.js App Router, React and TypeScript
- Tailwind CSS and responsive custom CSS
- Next.js Route Handlers for backend APIs
- Resend for enquiry email delivery
- Unstop as the participant registration system of record

## Run locally
```bash
npm install
cp .env.example .env.local
npm run dev
```

## Participant registration
The dedicated `/register` page explains eligibility, team size, tracks, schedule, venues and the event process. Participant entries are handled by the official Unstop listing; this website deliberately does not collect duplicate participant data.

Set `NEXT_PUBLIC_UNSTOP_URL` to the published public MechNova Unstop URL in Vercel Project Settings → Environment Variables. Until it is configured, the page clearly displays that the link is pending. Do not use the generic VIT EventHub QR code as a substitute for the MechNova registration URL.

## Contact and backend
- `/contact` – coordinator details and enquiry form for participant support, sponsorship, industry partnerships, mentoring, judging and in-kind support.
- `POST /api/contact` – server-side validation, honeypot spam check and enquiry delivery through Resend.
- `GET /api/health` – service health and non-secret integration readiness flags.
- `GET /api/event` – public event details and configured registration URL.
- `/register` – participant information page; links to Unstop when configured.

Configure the following environment variables in Vercel:
- `RESEND_API_KEY`
- `CONTACT_TO_EMAIL`
- `CONTACT_FROM_EMAIL` (a sender verified with Resend)
- `NEXT_PUBLIC_UNSTOP_URL` (when the official event listing is published)

The contact API does not claim successful delivery when Resend is missing or rejects a message. Enquiries are emailed to the configured organising-team inbox; participant registration records remain on Unstop.

## Deploy
Connect this repository to Vercel using the default Next.js build settings. Every commit to `main` will trigger the configured deployment.

## Launch checklist
- Add the official Unstop event URL.
- Verify the Resend sender domain and recipient inbox.
- Test one contact enquiry end-to-end.
- Confirm public coordinator phone details before launch.
- Confirm any fees, prizes, deadlines or additional eligibility rules before publishing them; they are intentionally not invented here.

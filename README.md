# MechNova 2027 Website

Official event website for **MechNova – The Engineering Hackathon (New Year Edition)**, hosted by the **ASME VIT Chennai Student Section** on 8–9 January 2027 at VIT Chennai.

## Confirmed event information
- Format: 24-hour hybrid mechanical, robotics and smart-systems hackathon.
- Round 0: mandatory online PPT/PDF shortlisting through Unstop; only shortlisted teams advance.
- Day 1 (8 Jan): hybrid build phase; remote participation is allowed and optional campus reporting is at AB3 – 201 (Gallery Classroom).
- Checkpoints: each team maintains a public GitHub repository and submits its link through Unstop at scheduled checkpoints; details are emailed to shortlisted teams.
- Day 2 (9 Jan): mandatory strictly offline final review and live demo at Kamaraj Auditorium; absence means disqualification.
- Campus hours: 9:00 AM–4:00 PM; no overnight campus stay. Participants arrange their own travel and accommodation; meals are not provided.
- VIT students are not provided OD; check attendance and academic schedules.
- Registration fee: ₹0; open to undergraduate and postgraduate students from all colleges; team size 1–5.
- 8 January: AB3 classrooms 201, 301 and 401.
- 9 January: Kamaraj Auditorium.
- Team size: 1–5 members.
- Eligibility: students from all colleges.
- Tracks: Machine Design & Mechanisms; Thermal & Energy Systems; Sustainable Energy & Materials; Robotics & Automation; Automobile Innovation.

## Stack
- Next.js App Router, React and TypeScript
- Responsive custom CSS
- Neon PostgreSQL for participant registration
- Resend for contact enquiry email delivery
- Unstop for official event-platform registration

## Participant registration
The `/register` page collects each participant’s own details. Every participant, including every team member, must submit an individual MechNova website form and complete an individual official Unstop registration, using the same email on both platforms.

Official listing: https://unstop.com/hackathons/mechnova-new-year-edition-vellore-institute-of-technology-vit-chennai-1894842

- `POST /api/register` validates and stores registrations in Neon PostgreSQL.
- `GET /api/registrations` returns the latest 500 entries only with `Authorization: Bearer <MECHNOVA_ADMIN_TOKEN>`.
- A repeat submission from the same email updates that participant's record instead of creating duplicates.

## Contact and backend
- `/contact` – coordinator details and enquiry form for participant support, sponsorship, industry partnerships, mentoring, judging and in-kind support.
- `POST /api/contact` – server-side validation, honeypot spam check and persistent enquiry storage; Resend email notification is optional.
- `GET /api/enquiries` – protected enquiry records endpoint using the same admin bearer token.
- `GET /api/health` – non-secret integration readiness flags.
- `GET /api/event` – public event details and official registration URL.

## Environment variables
Set these in Vercel:
- `DATABASE_URL` – Neon PostgreSQL connection string (required for participant registration).
- `MECHNOVA_ADMIN_TOKEN` – long random secret for private registration records endpoint.
- `NEXT_PUBLIC_UNSTOP_URL` – official Unstop listing URL.
- `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` – optional contact email delivery.

Apply `db/migrations/001_mechnova_registrations.sql` to Neon before opening registration. The APIs also create their tables defensively on first submission.

## Run locally
```bash
npm install
cp .env.example .env.local
npm run dev
```

## Deploy
Connect this repository to Vercel using the default Next.js build settings. Every commit to `main` triggers deployment.

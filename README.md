# Lotos 98 — Company Website

A production website I designed and built for **Lotos 98**, a Bulgarian company that manufactures and installs windows, doors and related joinery — PVC and aluminium frames (дограма), glazing units, blinds, mosquito nets and window sills.

It's a real client project (built for my father's business), currently **~90% complete and in active development**.

> 🔗 **Live demo:** https://lotus98.vercel.app

<!-- Add a screenshot of the homepage, e.g. docs/screenshot.png, then reference it:
![Homepage](docs/screenshot.png)
-->

## Overview

A multi-page marketing and catalogue site with structured product data, price lists and interactive calculators that let visitors estimate a price before contacting the company.

Main sections:

- **Products & services** — categorised catalogue for PVC and aluminium joinery, glazing units, blinds, mosquito nets and window sills, with detail pages.
- **Price calculators** — interactive tools that estimate cost for PVC frames and mosquito nets based on the visitor's inputs.
- **Price lists** — dedicated pricing pages per product category.
- **Gallery** — photos of completed work and the workshop.
- **Articles** — a small content section (blog-style) with dynamic per-article pages.
- **Certificates** — supplier/quality certificates (Aluplast, Viva-Plast, Lenox).
- **Promotions & special offers, About, FAQ, Contact.**

## Tech stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **UI:** React 19
- **Styling:** Tailwind CSS 4
- **Tooling:** ESLint
- **Content:** typed content/data modules (`src/content`, `src/data`) that separate copy and product data from the components

## Highlights

- Structured, typed content layer so product and pricing data lives separately from the UI and is easy to update.
- Interactive client-side price calculators.
- Dynamic routes for products and articles (`/produkti/[slug]`, `/statii/[slug]`).
- Fully in Bulgarian, aimed at the company's local customers.

## Run locally

Requires Node.js 18+.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

Other scripts: `npm run build` (production build), `npm start` (serve the build), `npm run lint`.

## Contact form

The form on `/kontakti` posts to `src/app/api/kontakti/route.ts`, which sends an email over SMTP with nodemailer. Nothing is stored in a database. Copy `.env.example` to `.env.local` and fill in `SMTP_PASSWORD` to send from your machine.

Mail is sent through Gmail (`smtp.gmail.com`, port 465, `lotos98ltd@gmail.com`) and arrives at `office@lotos98.eu`, which is hosted by ABV. We do not send through ABV because both of its SMTP servers refuse connections from Vercel (`554 not allowed`).

- `SMTP_PASSWORD` is a Google **app password**, not the Gmail password. It requires 2-Step Verification on the Google account. Google revokes app passwords when the account password changes, so create a new one after that and update it on the host.
- Gmail keeps a copy of every inquiry in **Sent**. The privacy policy promises that it is deleted within 1 year. Nothing deletes it automatically.

Two things live in the hosting settings, not in the code:

- **SMTP settings** — `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` and `CONTACT_TO_EMAIL` as environment variables.
- **Rate limit** — a Vercel Firewall rule: path equals `/api/kontakti`, 5 requests per 10 minutes per IP, then respond with 429.

### Moving away from Vercel

1. **Add the environment variables again** on the new host, then redeploy. Type the password in the host's settings, never in the code. Remove it from Vercel afterwards.
2. **Recreate the rate limit.** The Vercel rule does not move with the code, so without this step the form has no limit per visitor. Use the new host's firewall, Cloudflare, or nginx `limit_req`. Answer with status `429`; the form already shows the right message for it. The hidden field and the minimum fill time are in the code and keep working.
3. **Check that the host allows outgoing connections on port 465** (`smtp.gmail.com`). Send a real test inquiry and check that it arrives at `office@lotos98.eu`.
4. **Check the request size limit.** The form sends up to 4 MB of files, so the host must accept at least 4.5 MB (nginx allows only 1 MB by default: set `client_max_body_size 5m`).
5. **Node.js is required** (`npm run build`, `npm start`). A static-only host cannot run the form.
6. **Update the privacy policy** (`src/app/politika-za-poveritelnost/page.tsx`, sections 2.1 and 6), which names Vercel (and Gmail, if the mail provider changes too), and the date in `LEGAL_UPDATED`.

## Project structure

```
src/
├── app/          # routes (App Router): products, prices, gallery, articles, calculators, contact, ...
├── components/   # reusable UI components
├── content/      # typed page content & product data
└── data/         # articles and other structured data
public/           # images, brand assets, certificates
```

## Status & roadmap

The site is around 90% complete. Remaining work includes:

- **Images are placeholders and not final** — the current product, gallery and workshop photos are temporary and will be replaced with the company's final photography.
- Final content polish across pages.
- Completing the remaining calculator and price pages.

---

<sub>Built with Next.js · a real project for Lotos 98</sub>

# Lotos 98 — Company Website

A production website I designed and built for **Lotos 98**, a Bulgarian company that manufactures and installs windows, doors and related joinery — PVC and aluminium frames (дограма), glazing units, blinds, mosquito nets and window sills.

It's a real client project (built for my father's business), **finished and about to be launched**.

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
- **Projects** (`/proekti`) — filterable photos of installed work and finished products, plus two YouTube videos that load only after a click. The list is in `src/content/projects.ts`. Each video plays only from `start` to `end`, because the rest shows an old phone number. If a video is trimmed in YouTube Studio, update the seconds.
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

Other scripts: `npm run build` (production build), `npm start` (serve the build), `npm run lint`, `npm test`.

## Prices

Every price is in euro with VAT, at 100% advance payment. The company updates the price pages of the old site (lotos98.eu) every month and that is where the numbers come from.

| What | Where |
| --- | --- |
| PVC windows and doors | `src/content/pvcPricesPageData.ts` |
| Aluminium doors and sliding systems | `src/content/aluminumPricesPageData.ts` |
| Calculators, mosquito nets, sills, blinds, glass replacement | `src/content/dogramaPrices.ts` (the price pages read these numbers from here) |
| Glass price list per m² | `src/content/staklopaketi.ts` (published without a date) |
| Mesh replacement for roller mosquito nets | `src/content/netRepair.ts` |
| "Valid from" date for everything else | `PRICES_VALID_FROM` in `src/content/site.ts` |

**Monthly update:** change the numbers and `PRICES_VALID_FROM`, then the approved table in `tests/fixtures/approvedPrices.json`, and run `npm test`. It fails if any price on the site differs from the table.

### Unusual but confirmed prices

Two prices look like typing mistakes. The company confirmed both on 27.12.2026, so do not "fix" them:

| Product | Price | Why it looks wrong | Calculator |
| --- | --- | --- | --- |
| Aluminium door 1000 × 2000, coloured, frosted glass | 313 € | cheaper than the same door at 900 mm (388 €) | 408 € |
| Sliding, four panels, 3000 × 2000, wood colour, thermo panel | 1174 € | cheaper than frosted glass (1197 €), while in every other size the panel costs more than frosted glass | 1261 € |

### What the company does not sell

Aluminium with a thermal break, PVC profiles other than 5-chamber, colours outside the six in `PROFILES` (`src/content/site.ts`), and outside aluminium sills or canopies wider than 250 mm. Texts may explain these things as advice, but must not offer them.

## Redirects from the old site

The old lotos98.eu addresses are redirected in `src/content/redirects.ts` (used by `next.config.ts`). The gallery address is the single constant `GALLERY_PATH` there. `scripts/check-redirects.mjs` checks every old address, including query parameters such as `gclid`:

```bash
npm run build && npm start
npm run check:redirects
npm run check:redirects -- https://lotus98.vercel.app
```

New addresses from Search Console go in both files.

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
5. **HSTS.** Vercel adds the `Strict-Transport-Security` header by itself. The other security headers are in `next.config.ts` and move with the code.
6. **Node.js is required** (`npm run build`, `npm start`). A static-only host cannot run the form.
7. **Update the privacy policy** (`src/app/politika-za-poveritelnost/page.tsx`, sections 2.1 and 6), which names Vercel (and Gmail, if the mail provider changes too), and the date in `LEGAL_UPDATED`.

## Analytics, ads and cookie consent

Google Analytics 4 and Google Ads run with **Consent Mode v2 in basic mode**: `gtag.js` is not requested until the visitor allows it. The code is in `src/lib/analytics.ts` and `src/components/Analytics.tsx`, the banner in `src/components/CookieConsent.tsx`.

- **Choices:** statistics (Analytics), advertising (Ads) and Google Maps are separate. Bump `CONSENT_VERSION` in `src/lib/cookieConsent.ts` when a new purpose is added, so that everyone is asked again.
- **Where it runs:** only on the host in `SITE.url` (`src/content/site.ts`), with or without `www`. Localhost and every `*.vercel.app` address load nothing, even with the IDs set.
- **Withdrawing consent** deletes the Google cookies of this site and reloads the page.
- **Personal data:** none is sent in events. The Google account has automatic collection of typed emails and phones switched on, so the code sets `user_data` to an empty object to stop it. Do not remove that line.

| Event | When | Parameters |
| --- | --- | --- |
| `click_to_call` | click on any `tel:` link | `phone_number` (ours), `page_path` |
| `click_to_viber` | click on any `viber:` link | `viber_number` (ours), `page_path` |
| `contacts_view_desktop` | `/kontakti` open for 30 s on a computer, once per visit, not after a sent inquiry | `page_path` |
| `contact_form_submit` | inquiry sent successfully | `form_source`: `contact_form` or `calculator`, `page_path` |

**Never rename these events.** Google Ads imports them from Analytics by name and bids on them. They are sent only to Analytics (`send_to`), so one call cannot be counted twice. Do not create a second conversion for the same action directly in Google Ads.

### Launch day

Do the steps in this order.

1. **Old addresses.** Every address of the old site must redirect to a page on the new one, above all the landing pages of the active ads. Open each ad's final URL and check it.
2. **Domain.** At the DNS provider change only the records of the site (`lotos98.eu` and `www`). Keep the `MX` records (the office mail is at ABV) and `d2-1.lotos98.eu` (the calculator for distributors). Check that `SITE.url` is the final address. If it is a different domain, Google stays off until this is changed.
3. **Split the shared Google tag.** Analytics (`G-Y4XJZD7Q0M`), the active Ads code (`AW-17579955002`) and the old one (`AW-1062756132`) are in one Google tag, so loading one starts all three. In Google Analytics open *Admin → Data streams → lotos98.eu → Configure tag settings* and, under the tag's destinations, remove both `AW-` codes so that only `G-Y4XJZD7Q0M` is left. The Ads code keeps its own tag and the site loads it separately. In the same place turn off automatic collection of *user-provided data*. Google renames these menus from time to time. **Do not continue until this prints only `G-Y4XJZD7Q0M`** (it can take a few minutes):

   ```bash
   curl -s "https://www.googletagmanager.com/gtag/js?id=G-Y4XJZD7Q0M" | grep -oE '"vtp_destinationId":"[^"]+"' | sort -u
   ```

   Without this step a visitor who allows only statistics still causes one request to Google Ads, which the cookie policy says does not happen.
4. **Vercel.** *Project → Settings → Environment Variables*, environment **Production** only:
   - `NEXT_PUBLIC_GA_ID` = `G-Y4XJZD7Q0M`
   - `NEXT_PUBLIC_ADS_ID` = `AW-17579955002`

   Do not add `NEXT_PUBLIC_ANALYTICS_TEST`.
5. **Domain and redeploy.** Connect the domain in *Settings → Domains*, then *Deployments → ⋯ → Redeploy*. The IDs are built into the code, so they do nothing until a new deployment.
6. **Check in Realtime.** Open the real site in a private window, choose **Приемам всички**, click the phone, click Viber and send one test inquiry. In Google Analytics open *Reports → Realtime*, card *Event count by Event name*. The events show up within about a minute. Then open another private window, choose **Само необходими** and check that no new visitor appears.
7. **Old site.** Make sure it is no longer served, otherwise both sites count.
8. **`form_source` in reports.** *Admin → Custom definitions → Create custom dimension*: scope *Event*, parameter `form_source`. It is filled only from that day on.
9. **After 2–3 days** check in Google Ads (*Goals → Conversions*) that the four imported conversions are recording. Expect fewer `contact_form_submit` than before: the old site counted every click on the button, this one counts only sent inquiries.

### Trying it before launch

Normally there is no need: the tests cover the rules and requests to Google can be intercepted. To send real data from your machine on purpose, put both IDs and `NEXT_PUBLIC_ANALYTICS_TEST=on` in `.env.local`, restart, and remove them afterwards. Hits are marked with `debug_mode` and show in *Admin → DebugView*, but **they also count in the real Analytics**.

## Project structure

```
src/
├── app/          # routes (App Router): products, prices, gallery, articles, calculators, contact, ...
├── components/   # reusable UI components
├── content/      # typed page content & product data
└── data/         # articles and other structured data
public/           # images, brand assets, certificates
```

## Status

The site is finished and waiting for launch. The remaining steps are in [Launch day](#launch-day).

---

<sub>Built with Next.js · a real project for Lotos 98</sub>

# Clinic website

A professional website for a veterinary clinic, built with React + Vite. This copy is a **demo**, filled with the sample clinic *Bayside Animal Clinic*, for showing to prospective clients. For each paying clinic, copy this project and change one file.

## Pages

| Page | Address | What's on it |
| --- | --- | --- |
| Home | `/` | Headline, introduction, highlights, services preview, vets, how booking works, hours and map, call to action |
| Services | `/services` | Every service with a description and starting price |
| Veterinarians | `/veterinarians` | Vet profiles: photo or initials, focus, days |
| About us | `/about` | The clinic's story, what to expect, facilities |
| Request an appointment | `/appointment` | Booking request form with checks, time slots from the opening hours, and a privacy consent |
| Contact | `/contact` | Phone, email, address, hours, contact form, Google Map |
| Privacy policy | `/privacy` | Plain-language notice under the Data Privacy Act |

The top bar shows whether the clinic is **open now**, using Philippine time whatever the visitor's own time zone. **Log in** opens the client account.

## Client accounts

When connected to VETFLOW, clients of the clinic get an account on this website:

| Page | Address | What's on it |
| --- | --- | --- |
| Log in / Create account | `/login`, `/register` | Real accounts, with a privacy agreement. Forgot password sends a reset link. |
| Overview | `/account` | Next visit, today's medicines to tick off, requests waiting, pets, updates from the clinic |
| My pets | `/account/pets` | Add and edit pets; open a pet for its record |
| Pet record | `/account/pets/…` | Details, allergies, vaccines due, today's medicines, visit summaries (diagnosis, treatment, follow-up), vaccinations and deworming, lab results with attachments, medicines, conditions, visits |
| Book | `/account/book` | Choose a pet, service, date and time; the clinic confirms in VETFLOW |
| Visits | `/account/appointments` | Upcoming and past visits, cancel |
| Invoices | `/account/invoices` | Every invoice with what's paid and owed; open an invoice or receipt to print or save as PDF |

Clinic staff record consultations, vaccinations, lab results, medicines and invoices in VETFLOW; clients see them here. A consultation appears only once the vet finalises it.

## Run it (GitHub Codespaces)

```bash
npm install
cp .env.example .env.local   # then fill in the VETFLOW values
npm run dev                  # runs on port 5174
```

In Supabase → Authentication → URL Configuration → Redirect URLs, add this website's address followed by `/**` (for the Codespace, the address ending in `-5174.app.github.dev/**`; later, the clinic's domain). Sign-up and password emails can only bring people back to addresses listed there.

## Make a website for a new client

1. Copy this repository and name it after the clinic, for example `santos-vet-website`.
2. Edit **`src/content/clinic.js`**. Every word on the site is in this file: name, tagline, address, phone, hours, services and prices, vets, story, facilities and the privacy contact.
3. Connect it to VETFLOW with the four values in **`.env.example`** (see *Connect to VETFLOW* below). Once they are set, the demo ribbon disappears and the forms go live.
4. Replace **`public/logo.svg`** (the browser-tab icon) with the clinic's logo. The header emblem is in `src/components/Layout.jsx`. The colours are the ginger tabby palette (rust, marmalade, oat cream). To change them, edit `--forest` (buttons), `--deep` (dark bands), `--gold` and `--gold-ink` (accents) at the top of `src/styles/site.css`.
5. Vet photos: put them in `public/vets/` and add `photo: '/vets/camille.jpg'` to each vet.
6. **Hero photo** (recommended, for the full premium look): use a wide, bright photo of the clinic's own team with a pet, ideally 2400 × 1400 px, with the subject on the right half. Save it as `public/hero.jpg` and set `heroImage: '/hero.jpg'` and `heroImageAlt` in `clinic.js`. Without a photo, the site shows the illustrated lounge scene. Use photos the clinic owns, or stock photos whose licence allows commercial use.
7. **WhatsApp button:** set `whatsapp` to the clinic's number in international format, digits only (for example `639171234567`), or `''` to hide the button.
8. The four **quick-action cards** on the hero (`quickActions`) and the **feature strip** (`features`) are also in `clinic.js`.
9. Update the `<title>` and description in **`index.html`**, which are used by Google and social media.
10. Have the clinic review the privacy policy page before launch.

## Connect to VETFLOW

The website runs as a demo until these three values are set (in `.env.local` for Codespaces, and in your hosting's environment variables):

| Variable | Where to find it |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase → Project Settings → API → Project URL (the same project as VETFLOW, without `/rest/v1`) |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Same page, the **publishable** key. Never the secret key. |
| `VITE_CLINIC_SLUG` | The clinic's slug in VETFLOW (Super Admin → Clinics) |

When they are set:

- **Client accounts** work (see above), and the demo ribbon disappears.
- **Book appointment** from a visitor without an account goes to the clinic's VETFLOW **Appointments → Requests** tab. Signed-in clients book from their account instead. A phone number can have 3 open requests at most, and a clinic takes at most 40 an hour.
- **Contact** opens the visitor's email app with the message addressed to the clinic.

The clinic must be in **Setup** or **Active** status in VETFLOW.

## Publish on Vercel with the clinic's domain

1. Push to GitHub, then in Vercel choose **Add New → Project** and import the repository. The Vite settings are detected automatically.
2. Add the three VETFLOW values under **Settings → Environment Variables**, then redeploy. Add the clinic's domain with `/**` to Supabase's Redirect URLs.
3. **Settings → Domains**: add the clinic's domain (for example `baysidevet.com`) and follow Vercel's instructions to update the domain's DNS records.
4. HTTPS is set up automatically.

## Phone notifications

Owners can install the website on their phone (Add to Home Screen) and get
notifications when a visit is confirmed, a record or invoice is ready, a
reminder is sent, and when a medicine dose is due.

One-time setup, in this folder:

    bash setup-push.sh

It creates the keys, deploys the `send-push` function to Supabase and writes
`push-setup.sql`: run that once in Supabase → SQL Editor, then restart
`npm run dev`. iPhones need iOS 16.4 or later and the site added to the Home
Screen first. Without this setup, updates still pop up (with a chime) while
the website is open.

## Website-only clinics

For a clinic that buys only the website (no VETFLOW), put this in `.env.local`
(the Supabase lines are not needed):

    VITE_SITE_MODE=website

Client login, accounts and the "in your pocket" section are hidden, and the
booking form opens WhatsApp (or email) with the request written out for the
clinic. Choose WhatsApp or email with `bookingChannel` in
`src/content/clinic.js`. To upgrade the clinic to VETFLOW Complete later,
remove that line and add the VETFLOW connection values.

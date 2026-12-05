# Clinic website (demo)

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

The top bar shows whether the clinic is **open now**, using Philippine time whatever the visitor's own time zone. **Pet owner login** links to the VETFLOW portal.

## Run it (GitHub Codespaces)

```bash
npm install
cp .env.example .env.local   # optional: set the VETFLOW login link
npm run dev
```

## Make a website for a new client

1. Copy this repository and name it after the clinic, for example `santos-vet-website`.
2. Edit **`src/content/clinic.js`**. Every word on the site is in this file: name, tagline, address, phone, hours, services and prices, vets, story, facilities and the privacy contact.
3. Set `demo: false` in the same file. That removes the demo ribbon.
4. Replace **`public/logo.svg`** (the browser-tab icon) with the clinic's logo. The header emblem is in `src/components/Layout.jsx`. The colours are the ginger tabby palette (rust, marmalade, oat cream). To change them, edit `--forest` (buttons), `--deep` (dark bands), `--gold` and `--gold-ink` (accents) at the top of `src/styles/site.css`.
5. Vet photos: put them in `public/vets/` and add `photo: '/vets/camille.jpg'` to each vet.
6. **Hero photo** (recommended, for the full premium look): use a wide, bright photo of the clinic's own team with a pet, ideally 2400 × 1400 px, with the subject on the right half. Save it as `public/hero.jpg` and set `heroImage: '/hero.jpg'` and `heroImageAlt` in `clinic.js`. Without a photo, the site shows the illustrated lounge scene. Use photos the clinic owns, or stock photos whose licence allows commercial use.
7. **WhatsApp button:** set `whatsapp` to the clinic's number in international format, digits only (for example `639171234567`), or `''` to hide the button.
8. The four **quick-action cards** on the hero (`quickActions`) and the **feature strip** (`features`) are also in `clinic.js`.
9. Update the `<title>` and description in **`index.html`**, which are used by Google and social media.
10. Have the clinic review the privacy policy page before launch.

## Forms

The `formMode` setting in `src/content/clinic.js` controls what the forms do:

| `formMode` | What happens |
| --- | --- |
| `'display'` (now) | The visitor sees a confirmation, but nothing is sent. The demo shows a note saying so. |
| `'vetflow'` (coming) | The request goes to the clinic's VETFLOW appointment inbox. This is switched on once VETFLOW's booking inbox is built. |

Both forms include a hidden spam trap and an agreement to the privacy policy.

## Publish on Vercel with the clinic's domain

1. Push to GitHub, then in Vercel choose **Add New → Project** and import the repository. The Vite settings are detected automatically.
2. Optional: add `VITE_PORTAL_URL` under **Settings → Environment Variables**, then redeploy.
3. **Settings → Domains**: add the clinic's domain (for example `baysidevet.com`) and follow Vercel's instructions to update the domain's DNS records.
4. HTTPS is set up automatically.

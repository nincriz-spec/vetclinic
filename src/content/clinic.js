// =====================================================================
// ALL of this clinic's website content lives in this one file.
// To make a website for a new client: copy the project, then edit
// the values below (and replace the logo in /public).
// =====================================================================

const env = import.meta.env;
const supabaseKey = env.VITE_SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_ANON_KEY || '';
const live = Boolean(env.VITE_SUPABASE_URL && supabaseKey && env.VITE_CLINIC_SLUG);
// Package sold to this clinic:
//   VITE_SITE_MODE=website  → website only: no client accounts; bookings go to the clinic by WhatsApp or email
//   anything else           → VETFLOW Complete: client accounts, and bookings go into VETFLOW
const websiteOnly = (env.VITE_SITE_MODE || '').trim().toLowerCase() === 'website';

export const site = {
  // VETFLOW connection. Set these in .env.local and on Vercel (see .env.example).
  supabaseUrl: (env.VITE_SUPABASE_URL || '').replace(/\/(rest|auth)\/v1\/?.*$/, '').replace(/\/+$/, ''),
  supabaseKey,
  clinicSlug: env.VITE_CLINIC_SLUG || '',
  // Phone notifications (set by setup-push.sh). Empty = live alerts only while the site is open.
  vapidPublicKey: env.VITE_VAPID_PUBLIC_KEY || '',

  // Website only (no VETFLOW): hides client accounts and the "in your pocket" section.
  websiteOnly,
  accounts: !websiteOnly,

  // How the forms deliver:
  //   'vetflow' – real client accounts, and bookings go to the clinic's VETFLOW appointments inbox
  //   'message' – website only: the booking opens WhatsApp (or email) with the request ready to send
  //   'display' – demo: show a thank-you only, nothing is sent
  formMode: websiteOnly ? 'message' : live ? 'vetflow' : 'display',

  // Demo "nothing was sent" notes show only when not connected.
  demo: !live && !websiteOnly,
};

export const clinic = {
  name: 'Crizel’s Pet Clinic',
  shortName: 'Crizel’s',
  tagline: 'Veterinary care for dogs, cats and small pets in Caniogan City',
  eyebrow: 'Veterinary clinic · Caniogan City',
  // The thin bar at the very top of every page. Leave empty ('') to hide it.
  announcement: websiteOnly
    ? 'Book online anytime · Call or message us for same-day visits'
    : 'Book online anytime · See your pet’s records, vaccines and receipts in your account',
  // Website only: where booking requests are sent. 'whatsapp' (uses the number below) or 'email'.
  bookingChannel: 'whatsapp',
  // The home headline: first line in ink, second line in gold.
  headline: ['Where tails wag', 'and purrs return.'],
  // Put the clinic's own photo in /public and name it here, e.g. '/hero.jpg'.
  // Leave empty to show the illustrated scene.
  heroImage: '',
  heroImageAlt: 'A veterinarian and a pet owner with their dog and cat at the clinic',
  intro:
    'Check-ups, vaccines, surgery, dentistry, lab tests and grooming by three caring vets in Caniogan City. Book online in a minute' + (websiteOnly ? ' and we’ll confirm your time.' : ' and keep your pet’s records on your phone.'),
  vetflowSlug: 'bayside-animal-clinic-test',

  address: {
    line1: 'Brgy. Escoda',
    line2: 'Caniogan City 2907',
    mapQuery: 'Brgy. Escoda, Caniogan City 2907',
  },
  phone: '091987654321',
  phoneHref: '+6391987654321',
  email: 'crizelpetclinic@example.com',
  messenger: '', // e.g. 'https://m.me/baysidevet'
  whatsapp: '6391987654321', // international format, digits only; '' hides the chat button
  facebook: '', // e.g. 'https://facebook.com/baysidevet'

  // 0 = Sunday … 6 = Saturday. Times in 24-hour HH:MM, Philippine time.
  hours: [
    { days: [1, 2, 3, 4, 5], label: 'Monday to Friday', open: '09:00', close: '18:00' },
    { days: [6], label: 'Saturday', open: '09:00', close: '16:00' },
    { days: [0], label: 'Sunday and holidays', open: null, close: null },
  ],
  emergencyNote: 'For emergencies outside these hours, call or text the clinic number for the on-call vet.',

  // Shortcut cards floating on the hero.
  quickActions: [
    { label: 'Urgent care: call us', icon: 'phone', href: 'tel' },
    { label: 'Book a vaccination', icon: 'syringe', to: '/appointment?reason=Vaccination' },
    { label: 'Grooming', icon: 'scissors', to: '/appointment?reason=Grooming' },
    { label: 'Laboratory tests', icon: 'flask', to: '/services' },
  ],

  // The strip of four reasons under the hero.
  features: [
    { title: 'Experienced vets', text: 'Three veterinarians, each with a focus', icon: 'stethoscope' },
    { title: 'In-house laboratory', text: 'Same-day blood test results', icon: 'flask' },
    { title: 'Gentle grooming', text: 'Calm handling, careful finish', icon: 'scissors' },
    websiteOnly
      ? { title: 'Book online', text: 'Request a visit any time of day', icon: 'calendar' }
      : { title: 'Records online', text: 'Visits, vaccines and receipts', icon: 'shield' },
  ],

  highlights: [
    { title: 'Three veterinarians', text: 'General practice, surgery and dentistry, and care for cats and small pets.' },
    { title: 'In-house laboratory', text: 'Blood tests with same-day results, so treatment starts sooner.' },
    websiteOnly
      ? { title: 'Easy booking', text: 'Request a visit online and the front desk confirms your time.' }
      : { title: 'Your pet’s records online', text: 'See visits, vaccines, invoices and receipts in the pet owner portal.' },
  ],

  about: {
    story: [
      'Crizel’s Pet Clinic opened in Brgy. Escoda to give pet owners in Caniogan City careful, unhurried veterinary care close to home.',
      'Our team treats dogs, cats, rabbits and other small pets. We explain every diagnosis and every cost before treatment, and we keep your pet’s records in one place so any of our vets can pick up where the last visit left off.',
    ],
    values: [
      { title: 'Clear explanations', text: 'You know what we found, what we recommend and what it costs before we start.' },
      { title: 'Gentle handling', text: 'Calm rooms, patient handling and separate waiting times for nervous pets.' },
      websiteOnly
        ? { title: 'Records kept for you', text: 'Vaccination dates and visit notes are kept on file for every visit.' }
        : { title: 'Records you can see', text: 'Vaccination dates, visit summaries and receipts are in your portal.' },
    ],
    facilities: ['Two consultation rooms', 'Surgery and recovery area', 'In-house laboratory', 'Ultrasound', 'Grooming room', 'Cat-only waiting area'],
  },

  services: [
    { name: 'Consultation', price: 500, text: 'Full physical exam, history and a treatment plan.', bookable: true },
    { name: 'Vaccination', price: 800, text: 'Core vaccines for puppies, kittens and adult pets, with a record card.', bookable: true },
    { name: 'Anti-rabies vaccine', price: 350, text: 'Yearly rabies shot with certificate.', bookable: true },
    { name: 'Deworming', price: 250, text: 'Oral or topical, dosed by weight.', bookable: true },
    { name: 'Laboratory tests', price: 900, text: 'Complete blood count and chemistry with same-day results.', bookable: true },
    { name: 'Ultrasound', price: 1500, text: 'Abdominal scan, read by the vet on the day.', bookable: true },
    { name: 'Dental cleaning', price: 2500, text: 'Scaling and polish under anaesthesia, after a pre-check.', bookable: true },
    { name: 'Spay and neuter', price: 4500, text: 'Includes pre-surgery check and pain relief to take home.', bookable: true },
    { name: 'Grooming', price: 650, text: 'Bath, trim, nails and ear cleaning.', bookable: true },
  ],
  priceNote: 'Starting prices. Your vet confirms the final cost before any treatment.',

  // Pet care page: short guides owners can read anytime. Edit freely.
  careGuides: [
    { icon: 'heart', title: 'The first year with a puppy or kitten',
      summary: 'Vaccines, deworming and first check-ups set them up for life.',
      points: [
        'Vaccines are given as a series a few weeks apart, usually starting at 6 to 8 weeks old. Your vet sets the exact schedule.',
        'Deworming starts early and is repeated, because young pets pick up worms easily.',
        'Bring them in within the first week at home for a check-up, even if they look healthy.',
        'Ask about spaying or neutering, and the right age for your pet.',
      ] },
    { icon: 'syringe', title: 'Anti-rabies: a must, every year',
      summary: 'Required by law for dogs, and strongly advised for cats.',
      points: [
        'The Anti-Rabies Act of 2007 (Republic Act 9482) requires dog owners to have their dogs vaccinated against rabies.',
        'Cats can carry rabies too, so vaccinate them as well.',
        'Keep your pet’s vaccine card or certificate; it is in your account here after each visit.',
        'If your pet bites someone, or is bitten by another animal, call us the same day.',
      ] },
    { icon: 'shield', title: 'Ticks, fleas and tick fever',
      summary: 'Prevention is easier and cheaper than treatment.',
      points: [
        'Ticks can spread blood infections often called tick fever. Watch for tiredness, poor appetite, fever, pale gums or unusual bleeding.',
        'Use a tick and flea preventive all year; ask us which one suits your pet’s age and weight.',
        'Check ears, between toes and under the collar after walks.',
      ] },
    { icon: 'bolt', title: 'Hot days and heatstroke',
      summary: 'Philippine summers are hard on pets, especially flat-faced breeds.',
      points: [
        'Warning signs: heavy panting, drooling, weakness, vomiting or collapse.',
        'Move your pet to shade, wet the body with cool (not ice-cold) water, and call us right away.',
        'Walk early in the morning or in the evening; test the pavement with your hand first.',
        'Pugs, shih tzus, Persian cats and other flat-faced breeds overheat faster.',
      ] },
    { icon: 'flask', title: 'Foods that are dangerous',
      summary: 'Some everyday foods can make pets very sick.',
      points: [
        'Chocolate, grapes and raisins, onions and garlic, alcohol, and anything with xylitol (sugar-free gum and candy).',
        'Cooked bones can splinter; avoid them.',
        'Lilies are very dangerous for cats, even the pollen.',
        'If your pet ate something risky, call us right away and bring the packaging.',
      ] },
    { icon: 'tooth', title: 'Healthy teeth, healthy pet',
      summary: 'Bad breath is often the first sign of dental disease.',
      points: [
        'Brush with a pet toothpaste; never use human toothpaste.',
        'Have the teeth checked at every yearly visit.',
        'Red gums, drooling or chewing on one side mean it is time for a visit.',
      ] },
  ],

  // Questions owners ask (Contact page). Edit freely: one topic per button.
  faqs: [
    { topic: 'Visits', items: [
      { q: 'Do I need to book ahead?', a: 'Walk-ins are welcome during opening hours. Booking online, or joining the line from your phone, means less waiting.' },
      { q: 'How do I join the line from my phone?', a: 'Scan the QR code at the clinic entrance. You get a queue number on your phone, and it buzzes when it is almost your turn.' },
      { q: 'Can I choose my veterinarian?', a: 'Yes. Pick a vet when you book; each vet’s clinic days are shown on the Veterinarians page.' },
    ] },
    { topic: 'Records', items: [
      { q: 'Where can I see my pet’s vaccines and visits?', a: 'Create a free account on this website. Visit summaries, vaccines, lab results, invoices and receipts appear there after each visit.' },
      { q: 'Will you remind me when a vaccine is due?', a: 'Yes. Reminders appear in your account, and on your phone if you turn on notifications.' },
    ] },
    { topic: 'Payments', items: [
      { q: 'How can I pay?', a: 'Pay at the counter after your visit. Ask the front desk which payment methods are available.' },
      { q: 'Can I see my receipts online?', a: 'Yes. Every invoice and receipt is saved in your account, ready to view or print.' },
    ] },
    { topic: 'Boarding and grooming', items: [
      { q: 'What should I bring for boarding?', a: 'Your pet’s usual food, any medicines with written instructions, and a favourite blanket or toy. Vaccines should be up to date.' },
      { q: 'Can I see how my pet looked after grooming?', a: 'Yes. Before and after photos appear on your pet’s page in your account.' },
    ] },
  ],

  vets: [
    { name: 'Dr. Wilson', initials: 'W', focus: 'General practice, vaccinations and senior pet care.', days: 'Mon, Wed, Fri, Sat' },
    { name: 'Dr. Glory', initials: 'G', focus: 'Soft-tissue surgery, dentistry and ultrasound.', days: 'Tue, Thu, Sat' },
    { name: 'Dr. Shielo', initials: 'S', focus: 'Cats, rabbits and other small pets.', days: 'Mon to Thu' },
  ],

  bookingSteps: websiteOnly ? [
    { title: 'Send a request', text: 'Choose the reason, a date and a preferred time, then send it to us on WhatsApp.' },
    { title: 'We confirm the time', text: 'The front desk checks the vets’ schedule and replies to confirm or suggest another slot.' },
    { title: 'See you at the clinic', text: 'Bring your pet’s past records if you have them. We’ll take care of the rest.' },
  ] : [
    { title: 'Send a request', text: 'Choose the reason, a date and a preferred time, here or in your portal.' },
    { title: 'We confirm the time', text: 'The front desk checks the vets’ schedule and confirms or suggests another slot.' },
    { title: 'Follow it in your portal', text: 'See the booking, then your pet’s records, invoices and receipts after the visit.' },
  ],

  privacy: {
    controller: 'Crizel’s Pet Clinic',
    contactEmail: 'crizelpetclinic@example.com',
    updated: '5 December 2026',
  },
};

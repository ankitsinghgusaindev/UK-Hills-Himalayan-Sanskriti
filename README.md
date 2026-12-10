# UK Hills (v3)

Customer website for treks, pilgrimages and adventures across Uttarakhand.
Himalayan theme: snow-white and glacier-blue surfaces, pine and bugyal-green accents,
amber calls to action. Scenery is built with SVG and CSS: layered snow peaks, falling
snow, prayer flags, drifting clouds and wavy meadow edges. Scroll-driven reveals and
a booking flow with GST and online payment.

The admin portal is not part of this site. Its API routes remain in `server/`
so a separate admin site can use them.

## Structure

```
src/
  styles/
    index.css          entry point; imports everything in cascade order
    tokens.css         colours, type scale, spacing, motion (design tokens)
    base.css           reset and element defaults
    animations.css     all keyframes and the scroll-reveal rules
    layout.css         containers, grids, section and shared helpers
    components/        buttons, forms, cards, header, footer, modal, feedback
    pages/             home, listing, about, contact, auth, trips
  components/          Header, Footer, TrekCard, BookingModal, SuccessBooking
  pages/               Home, Packages, Adventures, About, Contact, Auth, MyTrips
  lib/                 api client, payments, formatting, image lookup
  context/             AuthContext (session state)
server/                Express API, SQLite database, seed data
```

## Run locally

```bash
cd server && cp .env.example .env && npm install && npm run dev   # http://localhost:4000
cd .. && npm install && npm run dev                              # http://localhost:5173
```

Without Razorpay keys, payments run in test mode and confirm instantly.

## Deploy

The Dockerfile and render.yaml build the frontend and serve it with the API.
Set the variables listed in `server/.env.example`.

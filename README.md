# Wrenfold Home Care — Compass Digital concept

A premium, conversion-focused landing page for a **fictional** residential cleaning company. Creative direction: *The Art of a Fresh Home*.

Live: https://compass-housecleaning.vercel.app

## Stack
Plain `index.html`, `style.css` and `script.js`. GSAP + ScrollTrigger and Lenis load from jsDelivr. No build step.

## Booking requests
The five-step booking form (service → home → preferred date → contact → review) validates every step and builds a structured request object (`bookingRequest()` in `script.js`).

Delivery, in order of preference, is set in the `CONFIG` object at the top of `script.js`:

1. **`bookingEndpoint`**: a real booking API or webhook (POST, JSON). Success is shown only after a 2xx response.
2. **WhatsApp** (default): opens `wa.me` with the full request prefilled. Set `whatsappNumber` (digits, international format). Empty = demo mode, where WhatsApp asks the visitor to choose a chat.
3. **Email fallback**: opens the visitor's email app with the request prefilled to `email`. The default address is a non-deliverable `.example` placeholder (`emailIsPlaceholder: true`).

Nothing is sent automatically. The success screen says the request is *ready* in WhatsApp or email and that the visitor must press send. No prices, availability or confirmed bookings are shown.

## Before going live for a real business
Fill in `CONFIG` (WhatsApp number, booking email, phone, service area, social links), replace the concept before/after photos with real, permitted ones, and review the FAQ answers against the company's actual policies.

Credits: [CREDITS.md](CREDITS.md) · Asset checklist: [ASSETS.md](ASSETS.md)

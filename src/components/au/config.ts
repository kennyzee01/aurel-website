import { EMAIL } from '../../content/contact'

/*
  AU's connections. Each is optional; AU adapts to what is set and never pretends a missing one exists.
  Set them in web/.env (see .env.example). None of them may hold a secret: VITE_ values are shipped to the browser.

    VITE_AU_ENDPOINT          Optional: AU's chat endpoint if it isn't this site's own /api/au (server/au.ts).
    VITE_AU_BOOKING_URL       A public scheduling page (e.g. Calendly or Cal.com). Opens inside AU.
                              Missing: "Book a call" becomes "Request a call", sent as an enquiry.
    VITE_AU_ENQUIRY_ENDPOINT  Optional: the enquiry endpoint if it isn't this site's own /api/enquiry
                              (server/enquiry.ts). Where enquiries are delivered is set on the server (ENQUIRY_* in
                              .env.example). If delivery isn't set up, visitors are offered their email app instead.
    VITE_AU_WHATSAPP          The business WhatsApp number, digits only with country code (e.g. 2348012345678).
                              Missing: no WhatsApp option is shown.
*/

const env = (k: string) => ((import.meta.env as Record<string, string | undefined>)[k] ?? '').trim()
const https = (u: string) => (/^https:\/\//i.test(u) ? u : '')

export const AU_CONFIG = {
  email: EMAIL,
  chatEndpoint: https(env('VITE_AU_ENDPOINT')) || '/api/au',
  bookingUrl: https(env('VITE_AU_BOOKING_URL')) || undefined,
  enquiryEndpoint: https(env('VITE_AU_ENQUIRY_ENDPOINT')) || '/api/enquiry',
  whatsapp: env('VITE_AU_WHATSAPP').replace(/\D/g, '') || undefined,
}

export const mailto = (subject: string, body = '') => `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ''}`
export const whatsappLink = (text: string) => (AU_CONFIG.whatsapp ? `https://wa.me/${AU_CONFIG.whatsapp}?text=${encodeURIComponent(text)}` : undefined)

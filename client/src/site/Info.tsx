import { useSearchParams } from "react-router-dom";
import { WHATSAPP_NUMBER } from "./ui";
import EnquiryForm from "./EnquiryForm";
import type { EnquiryKind } from "../../../shared/types";

const KINDS: EnquiryKind[] = ["general", "package", "flight", "hotel", "cab", "visa"];

function toKind(v: string | null): EnquiryKind {
  return KINDS.find((k) => k === v) ?? "general";
}

export function About() {
  return (
    <div className="container">
      <h2>About us</h2>
      <div className="card">
        <p>
          We are a travel agency that plans trips for families, couples and groups. Our agents build
          every itinerary by hand, and our booking system makes sure a departure is never overbooked.
        </p>
        <p className="muted">
          Replace this text with your agency's real story, team and years of experience.
        </p>
      </div>
    </div>
  );
}

export function Contact() {
  const [params] = useSearchParams();
  const initial = toKind(params.get("type"));

  return (
    <div className="container">
      <h2>Contact us</h2>
      <div className="detail-layout">
        <div className="card">
          <h3>Send an enquiry</h3>
          <p className="muted">
            Packages, flights, hotels, cabs and visas: tell us what you need and an agent will reply.
          </p>
          <EnquiryForm key={initial} initialKind={initial} />
        </div>
        <div className="card">
          <h3>Reach us directly</h3>
          <p><strong>Phone:</strong> +91 99999 99999</p>
          <p><strong>Email:</strong> hello@example.com</p>
          <p><strong>Office:</strong> Ahmedabad, Gujarat</p>
          <a className="btn accent" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer">
            Chat on WhatsApp
          </a>
          <p className="muted" style={{ marginTop: 14 }}>
            Replace the phone, email and address with your real details.
          </p>
        </div>
      </div>
    </div>
  );
}

const FAQS = [
  { q: "How do I book a package?", a: "Pick a package and a departure date, enter the traveller details, and confirm your booking." },
  { q: "Can I cancel my booking?", a: "Yes. Cancel from My bookings and the seats are released straight away." },
  { q: "Is there a group discount?", a: "Yes: 5% for 4 or more travellers and 10% for 6 or more." },
  { q: "Do you help with visas, flights and hotels?", a: "Yes. Send an enquiry from the Contact page and an agent will get back to you." },
];

export function Faq() {
  return (
    <div className="container">
      <h2>Frequently asked questions</h2>
      {FAQS.map((f) => (
        <details key={f.q} className="card">
          <summary><strong>{f.q}</strong></summary>
          <p className="muted">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

// END
import { WHATSAPP_NUMBER } from "./ui";

export function About() {
  return (
    <div className="container">
      <h2>About us</h2>
      <div className="card">
        <p>
          We are a travel agency that plans trips for families, couples and groups. Our agents build
          every itinerary by hand, and our booking system makes sure a departure is never overbooked.
        </p>
        <p className="muted">Replace this text with your agency's real story, team and years of experience.</p>
      </div>
    </div>
  );
}

export function Contact() {
  return (
    <div className="container">
      <h2>Contact us</h2>
      <div className="card">
        <p><strong>Phone:</strong> +91 99999 99999</p>
        <p><strong>Email:</strong> hello@example.com</p>
        <p><strong>Office:</strong> Ahmedabad, Gujarat</p>
        <a className="btn accent" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer">
          Chat on WhatsApp
        </a>
        <p className="muted" style={{ marginTop: 14 }}>The enquiry form comes in the next step, saved in the database.</p>
      </div>
    </div>
  );
}

const FAQS = [
  { q: "How do I book a package?", a: "Pick a package and a departure date, enter the traveller details, and pay online." },
  { q: "Can I cancel my booking?", a: "Yes. Cancel from your bookings page and the seats are released straight away." },
  { q: "Is there a group discount?", a: "Yes: 5% for 4 or more travellers and 10% for 6 or more." },
  { q: "Do you help with visas, flights and hotels?", a: "Yes. Send an enquiry and an agent will get back to you." },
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
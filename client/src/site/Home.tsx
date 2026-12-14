import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiGet, errorMessage } from "../api";
import type { PackageCardRow } from "../../../shared/types";
import PackageCard from "./PackageCard";
import PackImage from "./PackImage";
import Testimonials from "./Testimonials";
import Offers from "./Offers";

const WHY = [
  { icon: "🛡️", title: "Safe booking", text: "Seats are locked in the database, so a trip is never overbooked." },
  { icon: "💰", title: "Clear pricing", text: "Group discounts are applied automatically in your price." },
  { icon: "🧭", title: "Expert agents", text: "A friendly team plans every itinerary and handles changes." },
  { icon: "⭐", title: "Real reviews", text: "Ratings come from travellers who completed their trip." },
];

const DESTINATIONS = [
  { label: "Goa", search: "Goa" },
  { label: "Bali", search: "Bali" },
  { label: "Dubai", search: "Dubai" },
  { label: "Switzerland", search: "Swiss" },
  { label: "Maldives", search: "Maldives" },
  { label: "Japan", search: "Japan" },
];

export default function Home() {
  const navigate = useNavigate();
  const [packages, setPackages] = useState<PackageCardRow[]>([]);
  const [error, setError] = useState("");
  const [destination, setDestination] = useState("");
  const [date, setDate] = useState("");
  const [travellers, setTravellers] = useState("2");

  useEffect(() => {
    apiGet<PackageCardRow[]>("/packages")
      .then(setPackages)
      .catch((e: unknown) => setError(errorMessage(e)));
  }, []);

  const cities = useMemo(
    () => Array.from(new Set(packages.flatMap((p) => p.destinations))).sort(),
    [packages],
  );
  const featured = useMemo(
    () => [...packages].sort((a, b) => Number(b.avg_rating ?? 0) - Number(a.avg_rating ?? 0)).slice(0, 6),
    [packages],
  );

  function search(e: FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (destination.trim()) params.set("destination", destination.trim());
    if (date) params.set("date", date);
    params.set("travellers", travellers);
    navigate(`/packages?${params.toString()}`);
  }

  return (
    <>
      <section className="hero">
        <p className="eyebrow">Handpicked holidays</p>
        <h1>Find your next holiday</h1>
        <p className="hero-sub">Tour packages across India and the world, planned by people who love travel</p>
        <form className="searchbar" onSubmit={search}>
          <input
            list="cities"
            placeholder="Where to? (e.g. Goa)"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
          />
          <datalist id="cities">
            {cities.map((c) => <option key={c} value={c} />)}
          </datalist>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <select value={travellers} onChange={(e) => setTravellers(e.target.value)}>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>{n} traveller{n > 1 ? "s" : ""}</option>
            ))}
          </select>
          <button className="btn accent" type="submit">Search</button>
        </form>
      </section>

      <section className="section">
        <h2 className="section-title">Popular destinations</h2>
        <p className="section-sub">Where our travellers are heading</p>
        <div className="dest-grid">
          {DESTINATIONS.map((d, i) => (
            <Link
              key={d.label}
              to={`/packages?destination=${encodeURIComponent(d.search)}`}
              className="dest"
            >
              <PackImage id={i} name={d.label} activities={null} height={220} radius={20}>
                <span className="dest-name">{d.label}</span>
              </PackImage>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Featured packages</h2>
        <p className="section-sub">Our top-rated holidays</p>
        {error && <div className="error">{error}</div>}
        <div className="pgrid">
          {featured.map((p) => <PackageCard key={p.id} p={p} />)}
        </div>
        <p style={{ textAlign: "center", marginTop: 22 }}>
          <Link to="/packages" className="btn">See all packages</Link>
        </p>
      </section>

      <Offers />

      <section className="section">
        <h2 className="section-title">Why book with us</h2>
        <p className="section-sub">Planning made simple</p>
        <div className="why-grid">
          {WHY.map((w) => (
            <div key={w.title} className="why">
              <div className="icon">{w.icon}</div>
              <h3>{w.title}</h3>
              <p className="muted">{w.text}</p>
            </div>
          ))}
        </div>
      </section>

      <Testimonials />

      <section className="cta">
        <h2>Not sure where to go?</h2>
        <p>Tell us your budget and dates, and our agents will plan it for you.</p>
        <Link to="/contact" className="btn accent">Talk to an agent</Link>
      </section>
    </>
  );
}

// END
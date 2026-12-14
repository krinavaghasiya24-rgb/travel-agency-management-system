import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { apiGet, errorMessage } from "../api";
import type { PackageCardTyped } from "../../../shared/types";
import PackageCard from "./PackageCard";

export default function PackageList() {
  const [params] = useSearchParams();
  const [packages, setPackages] = useState<PackageCardTyped[]>([]);
  const [error, setError] = useState("");
  const [destination, setDestination] = useState(params.get("destination") ?? "");
  const [tripType, setTripType] = useState(params.get("type") ?? "");
  const [maxPrice, setMaxPrice] = useState(200000);
  const [duration, setDuration] = useState("any");
  const [sort, setSort] = useState("rating");

  useEffect(() => {
    apiGet<PackageCardTyped[]>("/packages")
      .then(setPackages)
      .catch((e: unknown) => setError(errorMessage(e)));
  }, []);

  const types = useMemo(
    () => Array.from(new Set(packages.map((p) => p.trip_type))).sort(),
    [packages],
  );

  const shown = useMemo(() => {
    const q = destination.trim().toLowerCase();
    return packages
      .filter((p) => {
        if (q && !p.name.toLowerCase().includes(q) && !p.destinations.some((d) => d.toLowerCase().includes(q))) {
          return false;
        }
        if (tripType !== "" && p.trip_type !== tripType) return false;
        if (Number(p.base_price) > maxPrice) return false;
        if (duration === "short" && p.duration_days > 5) return false;
        if (duration === "medium" && (p.duration_days < 6 || p.duration_days > 7)) return false;
        if (duration === "long" && p.duration_days < 8) return false;
        return true;
      })
      .sort((a, b) => {
        if (sort === "price_asc") return Number(a.base_price) - Number(b.base_price);
        if (sort === "price_desc") return Number(b.base_price) - Number(a.base_price);
        return Number(b.avg_rating ?? 0) - Number(a.avg_rating ?? 0);
      });
  }, [packages, destination, tripType, maxPrice, duration, sort]);

  return (
    <div className="container">
      <h2>Tour packages</h2>
      {error && <div className="error">{error}</div>}

      <div className="chips" style={{ marginBottom: 14 }}>
        <button
          type="button"
          className={tripType === "" ? "btn" : "chip"}
          style={{ border: 0, cursor: "pointer", font: "inherit" }}
          onClick={() => setTripType("")}
        >
          All types
        </button>
        {types.map((t) => (
          <button
            key={t}
            type="button"
            className={tripType === t ? "btn" : "chip"}
            style={{ border: 0, cursor: "pointer", font: "inherit" }}
            onClick={() => setTripType(t)}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="filters">
        <label>
          Destination or name
          <input value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="e.g. Bali" />
        </label>
        <label>
          Max price: ₹{maxPrice.toLocaleString("en-IN")}
          <input
            type="range" min={10000} max={200000} step={5000}
            value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))}
          />
        </label>
        <label>
          Duration
          <select value={duration} onChange={(e) => setDuration(e.target.value)}>
            <option value="any">Any</option>
            <option value="short">Up to 5 days</option>
            <option value="medium">6 to 7 days</option>
            <option value="long">8+ days</option>
          </select>
        </label>
        <label>
          Sort by
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="rating">Top rated</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
          </select>
        </label>
      </div>
      <p className="muted">{shown.length} package{shown.length === 1 ? "" : "s"} found</p>
      <div className="pgrid">
        {shown.map((p) => <PackageCard key={p.id} p={p} />)}
      </div>
    </div>
  );
}

// END
import { useState } from "react";
import type { FormEvent } from "react";
import { apiPost, errorMessage } from "../api";
import { asStrings } from "../site/ui";
import type { DestinationOption, ManagedPackage, PackageInput } from "../../../shared/types";

export default function PackageForm(props: {
  destinations: DestinationOption[];
  initial: ManagedPackage | null;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const start = props.initial;
  const [name, setName] = useState(start?.name ?? "");
  const [days, setDays] = useState(start ? String(start.duration_days) : "5");
  const [price, setPrice] = useState(start ? String(Number(start.base_price)) : "");
  const [activities, setActivities] = useState(
    start ? asStrings(start.itinerary.activities).join(", ") : "",
  );
  const [inclusions, setInclusions] = useState(
    start ? asStrings(start.itinerary.inclusions).join(", ") : "",
  );
  const [selected, setSelected] = useState<number[]>(start?.destination_ids ?? []);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function toggle(id: number) {
    setSelected((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));
  }

  function split(textValue: string): string[] {
    return textValue
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s !== "");
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    const body: PackageInput = {
      name,
      duration_days: Number(days),
      base_price: Number(price),
      activities: split(activities),
      inclusions: split(inclusions),
      destination_ids: selected,
    };
    setBusy(true);
    try {
      const path = start ? `/manage/packages/${start.id}` : "/manage/packages";
      await apiPost<{ id: number }>(path, body);
      props.onSaved();
    } catch (err: unknown) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card" onSubmit={(e) => void submit(e)}>
      <h3>{start ? `Edit package #${start.id}` : "Add a package"}</h3>
      {error && <div className="error">{error}</div>}

      <div className="row">
        <input style={{ flex: 2, minWidth: 220 }} placeholder="Package name" value={name}
          onChange={(e) => setName(e.target.value)} />
        <input style={{ width: 120 }} placeholder="Days" value={days}
          onChange={(e) => setDays(e.target.value)} />
        <input style={{ width: 160 }} placeholder="Price per person ₹" value={price}
          onChange={(e) => setPrice(e.target.value)} />
      </div>
      <p>
        <input style={{ width: "100%" }} placeholder="Activities, separated by commas (e.g. skiing, trekking)"
          value={activities} onChange={(e) => setActivities(e.target.value)} />
      </p>
      <p>
        <input style={{ width: "100%" }} placeholder="Inclusions, separated by commas (e.g. hotel, breakfast)"
          value={inclusions} onChange={(e) => setInclusions(e.target.value)} />
      </p>

      <p className="muted" style={{ marginBottom: 6 }}>
        Destinations, in the order the trip visits them (click in order):
      </p>
      <div className="chips">
        {props.destinations.map((d) => {
          const position = selected.indexOf(d.id);
          return (
            <button
              key={d.id}
              type="button"
              className={position === -1 ? "chip" : "btn"}
              style={{ border: 0, cursor: "pointer", font: "inherit" }}
              onClick={() => toggle(d.id)}
            >
              {position === -1 ? "" : `${position + 1}. `}{d.city}, {d.country}
            </button>
          );
        })}
      </div>

      <div className="row">
        <button className="btn accent" type="submit" disabled={busy}>
          {busy ? "Saving…" : start ? "Save changes" : "Add package"}
        </button>
        <button className="btn" type="button" onClick={props.onCancel}>Cancel</button>
      </div>
    </form>
  );
}

// END
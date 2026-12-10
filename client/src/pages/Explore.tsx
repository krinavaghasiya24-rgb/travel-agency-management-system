import { useEffect, useState } from "react";
import { apiGet, errorMessage } from "../api";
import type { AgentHierarchyRow, PackageSearchRow } from "../../../shared/types";

export default function Explore() {
  const [team, setTeam] = useState<AgentHierarchyRow[]>([]);
  const [activity, setActivity] = useState("scuba diving");
  const [results, setResults] = useState<PackageSearchRow[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiGet<AgentHierarchyRow[]>("/agents/hierarchy")
      .then(setTeam)
      .catch((e: unknown) => setError(errorMessage(e)));
  }, []);

  async function search() {
    setError("");
    try {
      const params = new URLSearchParams({ activity });
      setResults(await apiGet<PackageSearchRow[]>(`/package-search?${params.toString()}`));
    } catch (e: unknown) {
      setError(errorMessage(e));
    }
  }

  return (
    <div>
      <h2>Explore</h2>
      {error && <div className="error">{error}</div>}

      <div className="card">
        <h3>Search packages by activity</h3>
        <p className="muted">Searches inside the JSONB itinerary (uses a GIN index). Try: scuba diving, skiing, trekking, houseboat.</p>
        <div className="row">
          <input value={activity} onChange={(e) => setActivity(e.target.value)} />
          <button className="btn accent" onClick={() => void search()}>Search</button>
        </div>
        {results && results.length === 0 && <p className="muted">No packages offer that activity.</p>}
        <div className="grid">
          {(results ?? []).map((p) => (
            <div key={p.id} className="card">
              <h3>{p.name}</h3>
              <p className="muted">{p.duration_days} days</p>
              <p className="muted">{p.activities.join(", ")}</p>
              <p className="price">from ₹{p.base_price}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h3>Agent hierarchy</h3>
        <p className="muted">Built with a recursive CTE and a self-join on manager_id.</p>
        {team.map((a) => (
          <div key={a.id} style={{ paddingLeft: a.depth * 28, marginBottom: 8 }}>
            <strong>{a.name}</strong>{" "}
            <span className="muted">
              {a.manager_name ? `reports to ${a.manager_name}` : "top of the team"} · {a.manager_chain}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
import { useEffect, useState } from "react";
import { apiGet, apiPost, errorMessage } from "../api";
import PackageForm from "./PackageForm";
import DepartureManager from "./DepartureManager";
import NoDepartures from "./NoDepartures";
import type { DestinationOption, ManagedPackage } from "../../../shared/types";

export default function ManagePackages() {
  const [packages, setPackages] = useState<ManagedPackage[]>([]);
  const [destinations, setDestinations] = useState<DestinationOption[]>([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [reload, setReload] = useState(0);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ManagedPackage | null>(null);
  const [departuresFor, setDeparturesFor] = useState<ManagedPackage | null>(null);

  useEffect(() => {
    Promise.all([
      apiGet<ManagedPackage[]>("/manage/packages"),
      apiGet<DestinationOption[]>("/manage/destinations"),
    ])
      .then(([p, d]) => {
        setPackages(p);
        setDestinations(d);
      })
      .catch((e: unknown) => setError(errorMessage(e)));
  }, [reload]);

  function openNew() {
    setEditing(null);
    setFormOpen(true);
    setDeparturesFor(null);
  }

  function openEdit(p: ManagedPackage) {
    setEditing(p);
    setFormOpen(true);
    setDeparturesFor(null);
  }

  function saved() {
    setFormOpen(false);
    setEditing(null);
    setMessage("Package saved.");
    setReload((n) => n + 1);
  }

  async function remove(p: ManagedPackage) {
    if (!window.confirm(`Delete "${p.name}"?`)) return;
    setError("");
    setMessage("");
    try {
      await apiPost<{ id: number }>(`/manage/packages/${p.id}/delete`);
      setMessage(`"${p.name}" was deleted.`);
      setReload((n) => n + 1);
    } catch (e: unknown) {
      setError(errorMessage(e));
    }
  }

  return (
    <div>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <h2 style={{ margin: 0 }}>Manage packages</h2>
        <button className="btn accent" onClick={openNew}>+ Add package</button>
      </div>
      {error && <div className="error">{error}</div>}
      {message && <div className="success">{message}</div>}

      {formOpen && (
        <PackageForm
          key={editing ? editing.id : "new"}
          destinations={destinations}
          initial={editing}
          onSaved={saved}
          onCancel={() => setFormOpen(false)}
        />
      )}

      {departuresFor && (
        <DepartureManager
          key={departuresFor.id}
          pkg={departuresFor}
          onClose={() => {
            setDeparturesFor(null);
            setReload((n) => n + 1);
          }}
        />
      )}

      <div className="card">
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Id</th><th>Name</th><th>Days</th><th>Price</th><th>Stops</th><th>Departures</th><th></th>
              </tr>
            </thead>
            <tbody>
              {packages.map((p) => (
                <tr key={p.id}>
                  <td>{p.id}</td>
                  <td>{p.name}</td>
                  <td>{p.duration_days}</td>
                  <td>₹{Number(p.base_price).toLocaleString("en-IN")}</td>
                  <td>{p.destination_ids.length}</td>
                  <td>{p.departures}</td>
                  <td>
                    <button className="btn" onClick={() => openEdit(p)}>Edit</button>{" "}
                    <button className="btn" onClick={() => { setDeparturesFor(p); setFormOpen(false); }}>
                      Departures
                    </button>{" "}
                    <button className="btn bad" onClick={() => void remove(p)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <NoDepartures key={reload} />
    </div>
  );
}

// END
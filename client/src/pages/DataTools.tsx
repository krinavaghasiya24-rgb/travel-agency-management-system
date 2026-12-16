import { useEffect, useState } from "react";
import { apiGet, apiPost, errorMessage } from "../api";
import type { AgentInput, AgentRow } from "../../../shared/types";

export default function DataTools() {
  const [agents, setAgents] = useState<AgentRow[]>([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [reload, setReload] = useState(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [managerId, setManagerId] = useState("");
  const [bookingId, setBookingId] = useState("");

  useEffect(() => {
    apiGet<AgentRow[]>("/admin/agents")
      .then(setAgents)
      .catch((e: unknown) => setError(errorMessage(e)));
  }, [reload]);

  async function addAgent() {
    setError("");
    setMessage("");
    const body: AgentInput = {
      name,
      email,
      manager_id: managerId === "" ? null : Number(managerId),
    };
    try {
      await apiPost<{ id: number }>("/admin/agents", body);
      setMessage(`${name} was added as an agent.`);
      setName("");
      setEmail("");
      setManagerId("");
      setReload((n) => n + 1);
    } catch (e: unknown) {
      setError(errorMessage(e));
    }
  }

  async function deleteAgent(a: AgentRow) {
    if (!window.confirm(`Delete agent ${a.name}? Their bookings stay, with no agent.`)) return;
    setError("");
    setMessage("");
    try {
      await apiPost(`/admin/agents/${a.id}/delete`);
      setMessage(`${a.name} was deleted. Their ${a.bookings} booking(s) now have no agent.`);
      setReload((n) => n + 1);
    } catch (e: unknown) {
      setError(errorMessage(e));
    }
  }

  async function deleteBooking() {
    const id = Number(bookingId);
    if (!Number.isInteger(id) || id === 0) {
      setError("Enter a booking number");
      return;
    }
    if (!window.confirm(`Delete booking #${id} and its travellers?`)) return;
    setError("");
    setMessage("");
    try {
      await apiPost(`/admin/bookings/${id}/delete`);
      setMessage(`Booking #${id} and its travellers were deleted.`);
      setBookingId("");
    } catch (e: unknown) {
      setError(errorMessage(e));
    }
  }

  return (
    <div>
      <h2>Agents and cleanup</h2>
      {error && <div className="error">{error}</div>}
      {message && <div className="success">{message}</div>}

      <div className="card">
        <h3>Add an agent</h3>
        <div className="row">
          <input placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} />
          <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <select value={managerId} onChange={(e) => setManagerId(e.target.value)}>
            <option value="">No manager</option>
            {agents.map((a) => (
              <option key={a.id} value={a.id}>Reports to {a.name}</option>
            ))}
          </select>
          <button className="btn accent" onClick={() => void addAgent()}>Add agent</button>
        </div>
      </div>

      <div className="card">
        <h3>Agents</h3>
        <div className="scroll">
          <table>
            <thead>
              <tr><th>Id</th><th>Name</th><th>Email</th><th>Manager</th><th>Bookings</th><th></th></tr>
            </thead>
            <tbody>
              {agents.map((a) => (
                <tr key={a.id}>
                  <td>{a.id}</td>
                  <td>{a.name}</td>
                  <td>{a.email}</td>
                  <td>{a.manager_name ?? "—"}</td>
                  <td>{a.bookings}</td>
                  <td>
                    <button className="btn bad" onClick={() => void deleteAgent(a)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h3>Delete a booking</h3>
        <p className="muted">
          Removes the booking and its travellers, and gives its seats back. A booking with payments
          cannot be deleted. Cancel it instead.
        </p>
        <div className="row">
          <input style={{ width: 160 }} placeholder="Booking number" value={bookingId}
            onChange={(e) => setBookingId(e.target.value)} />
          <button className="btn bad" onClick={() => void deleteBooking()}>Delete booking</button>
        </div>
      </div>
    </div>
  );
}

// END
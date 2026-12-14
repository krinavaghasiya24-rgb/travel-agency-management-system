import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth";
import { errorMessage } from "../api";
import { returnPath } from "./returnTo";

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await signup({ name, email, password, phone, city });
      navigate(returnPath(location) ?? "/my-bookings");
    } catch (err: unknown) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: 420, margin: "30px auto" }}>
        <h2>Create your account</h2>
        {error && <div className="error">{error}</div>}
        <form onSubmit={(e) => void submit(e)}>
          <p>
            <input style={{ width: "100%" }} placeholder="Full name" value={name}
              onChange={(e) => setName(e.target.value)} />
          </p>
          <p>
            <input style={{ width: "100%" }} type="email" placeholder="Email" value={email}
              onChange={(e) => setEmail(e.target.value)} />
          </p>
          <p>
            <input style={{ width: "100%" }} type="password" placeholder="Password (8+ characters)"
              value={password} onChange={(e) => setPassword(e.target.value)} />
          </p>
          <p>
            <input style={{ width: "100%" }} placeholder="Phone (optional)" value={phone}
              onChange={(e) => setPhone(e.target.value)} />
          </p>
          <p>
            <input style={{ width: "100%" }} placeholder="City (optional)" value={city}
              onChange={(e) => setCity(e.target.value)} />
          </p>
          <button className="btn accent" type="submit" disabled={busy}>
            {busy ? "Creating…" : "Sign up"}
          </button>
        </form>
        <p className="muted">
          Already have an account? <Link to="/login" state={location.state}>Log in</Link>
        </p>
      </div>
    </div>
  );
}

// END
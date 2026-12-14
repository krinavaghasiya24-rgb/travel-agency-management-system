import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { apiGet, apiPost, errorMessage } from "../api";
import type { CouponInput, CouponKind, CouponRow } from "../../../shared/types";

function discountText(c: CouponRow): string {
  return c.kind === "percent"
    ? `${Number(c.value)}%`
    : `₹${Number(c.value).toLocaleString("en-IN")}`;
}

export default function Coupons() {
  const [rows, setRows] = useState<CouponRow[]>([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [reload, setReload] = useState(0);

  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [kind, setKind] = useState<CouponKind>("percent");
  const [value, setValue] = useState("10");
  const [minAmount, setMinAmount] = useState("0");
  const [maxUses, setMaxUses] = useState("");
  const [expires, setExpires] = useState("");
  const [showOnSite, setShowOnSite] = useState(true);

  useEffect(() => {
    apiGet<CouponRow[]>("/manage/coupons")
      .then(setRows)
      .catch((e: unknown) => setError(errorMessage(e)));
  }, [reload]);

  async function create(e: FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    const body: CouponInput = {
      code,
      description,
      kind,
      value: Number(value),
      min_amount: Number(minAmount),
      max_uses: maxUses.trim() === "" ? null : Number(maxUses),
      expires_on: expires === "" ? null : expires,
      show_on_site: showOnSite,
    };
    try {
      await apiPost<{ id: number }>("/manage/coupons", body);
      setMessage(`Coupon ${code.toUpperCase()} created.`);
      setCode("");
      setDescription("");
      setReload((n) => n + 1);
    } catch (err: unknown) {
      setError(errorMessage(err));
    }
  }

  async function toggle(c: CouponRow) {
    setError("");
    try {
      await apiPost(`/manage/coupons/${c.id}/active`, { active: !c.active });
      setReload((n) => n + 1);
    } catch (err: unknown) {
      setError(errorMessage(err));
    }
  }

  async function remove(c: CouponRow) {
    if (!window.confirm(`Delete coupon ${c.code}?`)) return;
    setError("");
    setMessage("");
    try {
      await apiPost(`/manage/coupons/${c.id}/delete`);
      setMessage(`Coupon ${c.code} deleted.`);
      setReload((n) => n + 1);
    } catch (err: unknown) {
      setError(errorMessage(err));
    }
  }

  return (
    <div>
      <h2>Coupons and offers</h2>
      {error && <div className="error">{error}</div>}
      {message && <div className="success">{message}</div>}

      <form className="card" onSubmit={(e) => void create(e)}>
        <h3>Create a coupon</h3>
        <div className="row">
          <input placeholder="CODE (letters and numbers)" value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())} />
          <input style={{ flex: 1, minWidth: 220 }} placeholder="Description shown on the site"
            value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div className="row">
          <select value={kind} onChange={(e) => setKind(e.target.value === "fixed" ? "fixed" : "percent")}>
            <option value="percent">Percent off</option>
            <option value="fixed">Fixed amount off (₹)</option>
          </select>
          <input style={{ width: 110 }} placeholder="Value" value={value}
            onChange={(e) => setValue(e.target.value)} />
          <input style={{ width: 170 }} placeholder="Minimum booking ₹" value={minAmount}
            onChange={(e) => setMinAmount(e.target.value)} />
          <input style={{ width: 150 }} placeholder="Max uses (empty = no limit)" value={maxUses}
            onChange={(e) => setMaxUses(e.target.value)} />
          <label className="muted">
            Expires <input type="date" value={expires} onChange={(e) => setExpires(e.target.value)} />
          </label>
          <label className="muted">
            <input type="checkbox" checked={showOnSite} onChange={(e) => setShowOnSite(e.target.checked)} />{" "}
            Show on home page
          </label>
        </div>
        <button className="btn accent" type="submit">Create coupon</button>
      </form>

      <div className="card">
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Code</th><th>Discount</th><th>Minimum</th><th>Used</th><th>Expires</th>
                <th>Status</th><th>On site</th><th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id}>
                  <td><strong>{c.code}</strong><br /><span className="muted">{c.description}</span></td>
                  <td>{discountText(c)}</td>
                  <td>₹{Number(c.min_amount).toLocaleString("en-IN")}</td>
                  <td>{c.uses}{c.max_uses ? ` / ${c.max_uses}` : ""}</td>
                  <td>{c.expires_on ?? "—"}</td>
                  <td>{c.active ? "Active" : "Inactive"}</td>
                  <td>{c.show_on_site ? "Yes" : "No"}</td>
                  <td>
                    <button className="btn" onClick={() => void toggle(c)}>
                      {c.active ? "Deactivate" : "Activate"}
                    </button>{" "}
                    <button className="btn bad" onClick={() => void remove(c)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// END
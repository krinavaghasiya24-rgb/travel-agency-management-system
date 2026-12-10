import { useState } from "react";
import type { ReactNode } from "react";
import { downloadCsv, errorMessage } from "../api";

export default function Section(props: {
  title: string;
  csv?: string;
  note?: string;
  children: ReactNode;
}) {
  const [error, setError] = useState("");

  async function download(name: string) {
    setError("");
    try {
      await downloadCsv(name);
    } catch (e: unknown) {
      setError(errorMessage(e));
    }
  }

  return (
    <div className="card">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <h3 style={{ margin: 0 }}>{props.title}</h3>
        {props.csv && (
          <button className="btn" onClick={() => void download(props.csv ?? "")}>
            Download CSV
          </button>
        )}
      </div>
      {error && <div className="error">{error}</div>}
      {props.note && <p className="muted">{props.note}</p>}
      {props.children}
    </div>
  );
}

// END
import { useState } from "react";
import type { ReactNode } from "react";
import { downloadReport, errorMessage } from "../api";
import type { ReportFormat } from "../api";

const FORMATS: { id: ReportFormat; label: string }[] = [
  { id: "csv", label: "CSV" },
  { id: "xlsx", label: "Excel" },
  { id: "pdf", label: "PDF" },
];

export default function Section(props: {
  title: string;
  csv?: string;
  note?: string;
  children: ReactNode;
}) {
  const [error, setError] = useState("");

  async function download(name: string, format: ReportFormat) {
    setError("");
    try {
      await downloadReport(name, format);
    } catch (e: unknown) {
      setError(errorMessage(e));
    }
  }

  return (
    <div className="card">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <h3 style={{ margin: 0 }}>{props.title}</h3>
        {props.csv && (
          <div className="row" style={{ margin: 0 }}>
            <span className="muted">Download:</span>
            {FORMATS.map((f) => (
              <button
                key={f.id}
                className="btn"
                onClick={() => void download(props.csv ?? "", f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}
      </div>
      {error && <div className="error">{error}</div>}
      {props.note && <p className="muted">{props.note}</p>}
      {props.children}
    </div>
  );
}

// END
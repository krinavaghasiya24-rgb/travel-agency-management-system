import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { API_BASE, apiGet, apiPost, errorMessage } from "../api";
import { Table } from "../Table";
import type {
  MonthlySalesRow,
  MonthlyGrowthRow,
  AgentLeaderboardRow,
  RepeatCustomerRate,
  FrequentCustomerRow,
  SeatUtilisationReport,
  PackageRatingRow,
  RevenueByDestinationRow,
} from "../../../shared/types";

interface ReportData {
  sales: MonthlySalesRow[];
  growth: MonthlyGrowthRow[];
  leaderboard: AgentLeaderboardRow[];
  repeat: RepeatCustomerRate;
  frequent: FrequentCustomerRow[];
  seats: SeatUtilisationReport;
  ratings: PackageRatingRow[];
  revenue: RevenueByDestinationRow[];
}

function Section(props: { title: string; csv?: string; note?: string; children: ReactNode }) {
  return (
    <div className="card">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <h3 style={{ margin: 0 }}>{props.title}</h3>
        {props.csv && (
          <a className="csv" href={`${API_BASE}/reports/export/${props.csv}`}>Download CSV</a>
        )}
      </div>
      {props.note && <p className="muted">{props.note}</p>}
      {props.children}
    </div>
  );
}

export default function Reports() {
  const [data, setData] = useState<ReportData | null>(null);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    Promise.all([
      apiGet<MonthlySalesRow[]>("/monthly-sales"),
      apiGet<MonthlyGrowthRow[]>("/reports/monthly-growth"),
      apiGet<AgentLeaderboardRow[]>("/reports/agent-leaderboard"),
      apiGet<RepeatCustomerRate>("/reports/repeat-customers"),
      apiGet<FrequentCustomerRow[]>("/reports/frequent-customers"),
      apiGet<SeatUtilisationReport>("/reports/seat-utilisation"),
      apiGet<PackageRatingRow[]>("/reports/package-ratings"),
      apiGet<RevenueByDestinationRow[]>("/reports/revenue-by-destination"),
    ])
      .then(([sales, growth, leaderboard, repeat, frequent, seats, ratings, revenue]) =>
        setData({ sales, growth, leaderboard, repeat, frequent, seats, ratings, revenue }),
      )
      .catch((e: unknown) => setError(errorMessage(e)));
  }, []);

  async function refreshSales() {
    setRefreshing(true);
    try {
      const sales = await apiPost<MonthlySalesRow[]>("/monthly-sales/refresh");
      setData((d) => (d ? { ...d, sales } : d));
    } catch (e: unknown) {
      setError(errorMessage(e));
    } finally {
      setRefreshing(false);
    }
  }

  if (error) return <div className="error">{error}</div>;
  if (!data) return <p>Loading reports…</p>;

  return (
    <div>
      <h2>Reports</h2>

      <Section title="Monthly sales summary (materialized view)">
        <div className="row">
          <button className="btn accent" disabled={refreshing} onClick={() => void refreshSales()}>
            {refreshing ? "Refreshing…" : "Refresh"}
          </button>
        </div>
        <Table rows={data.sales} />
      </Section>

      <Section title="1. Revenue by destination and month" csv="revenue-by-destination" note="First 30 rows. The CSV has everything.">
        <Table rows={data.revenue.slice(0, 30)} />
      </Section>

      <Section title="2. Month-over-month revenue growth" csv="monthly-growth">
        <Table rows={data.growth} />
      </Section>

      <Section title="3. Agent leaderboard per month" csv="agent-leaderboard" note="First 20 rows. The CSV has everything.">
        <Table rows={data.leaderboard.slice(0, 20)} />
      </Section>

      <Section title="4. Repeat customer rate" csv="repeat-customers">
        <Table rows={[data.repeat]} />
        <h3 style={{ marginTop: 18 }}>Customers with more than 3 bookings</h3>
        <Table rows={data.frequent} />
      </Section>

      <Section title="5. Seat utilisation" csv="seat-utilisation-packages">
        <h3>Per package</h3>
        <Table rows={data.seats.by_package} />
        <h3 style={{ marginTop: 18 }}>Per departure (latest 20)</h3>
        <Table rows={data.seats.by_departure.slice(0, 20)} />
      </Section>

      <Section title="6. Average rating per package" csv="package-ratings">
        <Table rows={data.ratings} />
      </Section>
    </div>
  );
}
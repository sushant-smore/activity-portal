// frontend/src/pages/Dashboard.jsx
import React, { useEffect, useState } from "react";
import dayjs from "dayjs";
import { api } from "../api";

export default function Dashboard() {
  const [from, setFrom] = useState(dayjs().subtract(30, "day").format("YYYY-MM-DD"));
  const [to, setTo] = useState(dayjs().format("YYYY-MM-DD"));
  const [summary, setSummary] = useState(null);
  const [oem, setOem] = useState([]);
  const [bm, setBm] = useState([]);
  const [month, setMonth] = useState([]);

  const load = async () => {
    const [s, o, b, m] = await Promise.all([
      api.summary(from, to),
      api.oem(from, to),
      api.bm(from, to),
      api.month(from, to),
    ]);
    setSummary(s);
    setOem(o);
    setBm(b);
    setMonth(m);
  };

  useEffect(() => { load(); }, []); // initial load

  return (
    <div style={{ fontFamily: "Inter, system-ui", padding: 16 }}>
      <h2>Dashboard</h2>

      {/* Date range filter */}
      <div style={{ display: "flex", gap: 12, alignItems: "center", margin: "12px 0" }}>
        <div>
          <label>From&nbsp;</label>
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        </div>
        <div>
          <label>To&nbsp;</label>
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
        <button onClick={load}>View Activity</button>
      </div>

      {/* KPI cards */}
      {summary && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          <Card title="All Demo" value={summary.allDemo} />
          <Card title="All PoC" value={summary.allPoC} />
          <Card title="All Converted" value={summary.converted} />
          <Card title="Total" value={summary.total} />
        </div>
      )}

      <Section title="OEM-wise Activity"><SimpleList rows={oem} /></Section>
      <Section title="Business Manager-wise Activity"><SimpleList rows={bm} /></Section>
      <Section title="Month-wise Activity"><SimpleList rows={month} /></Section>
    </div>
  );
}

function Card({ title, value }) {
  return (
    <div style={{ border: "1px solid #eee", borderRadius: 12, padding: 16, boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
      <div style={{ fontSize: 12, color: "#555" }}>{title}</div>
      <div style={{ fontSize: 28, fontWeight: 700 }}>{value}</div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div style={{ marginTop: 24 }}>
      <h3 style={{ marginBottom: 8 }}>{title}</h3>
      <div style={{ border: "1px solid #eee", borderRadius: 12, padding: 16 }}>{children}</div>
    </div>
  );
}

function SimpleList({ rows }) {
  if (!rows?.length) return <div>No data</div>;
  return (
    <ul style={{ margin: 0, paddingLeft: 16 }}>
      {rows.map((r) => (
        <li key={r.label}>{r.label}: {r.count}</li>
      ))}
    </ul>
  );
}

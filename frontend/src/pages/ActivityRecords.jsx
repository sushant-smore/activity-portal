// frontend/src/pages/ActivityRecords.jsx
import React, { useEffect, useState } from "react";
import { getActivities } from "../api";
import dayjs from "dayjs";

export default function ActivityRecords() {
  const [rows, setRows] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState("");
  const [from, setFrom] = useState(dayjs().subtract(30, "day").format("YYYY-MM-DD"));
  const [to, setTo] = useState(dayjs().format("YYYY-MM-DD"));

  const load = async () => {
    const r = await getActivities({ page, q, from, to });
    setRows(r.rows);
    setTotal(r.total);
  };

  useEffect(() => { load(); }, [page]);

  return (
    <div>
      <h2>All Activity Records</h2>

      {/* Filters */}
      <div style={{ display: "flex", gap: 12, marginBottom: 12 }}>
        <input placeholder="Search..." value={q} onChange={(e) => setQ(e.target.value)} />
        <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        <button onClick={() => { setPage(1); load(); }}>Apply</button>
      </div>

      {/* Table */}
      <table border="1" cellPadding="6" style={{ borderCollapse: "collapse", width: "100%" }}>
        <thead>
          <tr>
            <th>Date</th>
            <th>Type</th>
            <th>Converted</th>
            <th>OEM</th>
            <th>Business Manager</th>
            <th>Region</th>
            <th>Partner</th>
            <th>Product</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((a) => (
            <tr key={a.id}>
              <td>{a.activity_date}</td>
              <td>{a.type}</td>
              <td>{a.converted ? "Yes" : "No"}</td>
              <td>{a.oem}</td>
              <td>{a.business_manager}</td>
              <td>{a.region}</td>
              <td>{a.partner}</td>
              <td>{a.product}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Pager */}
      <div style={{ marginTop: 12 }}>
        Page {page}, {total} records
        <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</button>
        <button disabled={(page * 25) >= total} onClick={() => setPage(page + 1)}>Next</button>
      </div>
    </div>
  );
}

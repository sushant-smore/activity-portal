// frontend/src/pages/Projects.jsx
import React, { useEffect, useState } from "react";
import { getProjects } from "../api";

export default function Projects() {
  const [rows, setRows] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState("");

  const load = async () => {
    const r = await getProjects({ page, q });
    setRows(r.rows);
    setTotal(r.total);
  };

  useEffect(() => { load(); }, [page]);

  return (
    <div>
      <h2>All Projects</h2>

      {/* Filters */}
      <div style={{ display: "flex", gap: 12, marginBottom: 12 }}>
        <input placeholder="Search..." value={q} onChange={(e) => setQ(e.target.value)} />
        <button onClick={() => { setPage(1); load(); }}>Apply</button>
      </div>

      {/* Table */}
      <table border="1" cellPadding="6" style={{ borderCollapse: "collapse", width: "100%" }}>
        <thead>
          <tr>
            <th>Name</th>
            <th>Customer</th>
            <th>Start</th>
            <th>End</th>
            <th>Owner</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <tr key={p.id}>
              <td>{p.name}</td>
              <td>{p.customer}</td>
              <td>{p.start_date || "-"}</td>
              <td>{p.end_date || "-"}</td>
              <td>{p.owner}</td>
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

// frontend/src/pages/CertificateRecords.jsx
import React, { useEffect, useState } from "react";
import { getCertificates } from "../api";

export default function CertificateRecords() {
  const [rows, setRows] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState("");

  const load = async () => {
    const r = await getCertificates({ page, q });
    setRows(r.rows);
    setTotal(r.total);
  };

  useEffect(() => { load(); }, [page]);

  return (
    <div>
      <h2>All Certificate Records</h2>

      {/* Filters */}
      <div style={{ display: "flex", gap: 12, marginBottom: 12 }}>
        <input placeholder="Search..." value={q} onChange={(e) => setQ(e.target.value)} />
        <button onClick={() => { setPage(1); load(); }}>Apply</button>
      </div>

      {/* Table */}
      <table border="1" cellPadding="6" style={{ borderCollapse: "collapse", width: "100%" }}>
        <thead>
          <tr>
            <th>Engineer</th>
            <th>Email</th>
            <th>Certificate</th>
            <th>OEM</th>
            <th>Type</th>
            <th>Payment</th>
            <th>Issue Date</th>
            <th>Expiry</th>
            <th>File</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((c) => (
            <tr key={c.id}>
              <td>{c.engineer_name}</td>
              <td>{c.engineer_email}</td>
              <td>{c.certificate_name}</td>
              <td>{c.oem}</td>
              <td>{c.certificate_type}</td>
              <td>{c.payment_type}</td>
              <td>{c.issue_date || "-"}</td>
              <td>{c.expiration_date || "-"}</td>
              <td>{c.file_path ? <a href={`/files/${c.file_path}`} target="_blank">View</a> : "-"}</td>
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

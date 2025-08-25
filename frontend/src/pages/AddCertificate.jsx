// frontend/src/pages/AddCertificate.jsx
import React, { useState } from "react";
import { createCertificate } from "../api";

export default function AddCertificate() {
  const [form, setForm] = useState({
    engineer_email: "",
    certificate_name: "",
    oem: "",
    certificate_type: "",
    payment_type: "",
    issue_date: "",
    expiration_date: "",
  });
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState("");

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k,v]) => { if (v) fd.append(k,v); });
      if (file) fd.append("file", file);
      await createCertificate(fd);
      setMsg("✅ Certificate added");
    } catch (err) {
      setMsg("❌ " + err.message);
    }
  };

  return (
    <div>
      <h2>Add Certificate</h2>
      <form onSubmit={submit} style={{ display: "grid", gap: 12, maxWidth: 400 }}>
        <label>Email <input value={form.engineer_email} onChange={set("engineer_email")} /></label>
        <label>Certificate Name <input value={form.certificate_name} onChange={set("certificate_name")} required /></label>
        <label>OEM <input value={form.oem} onChange={set("oem")} /></label>
        <label>Type <input value={form.certificate_type} onChange={set("certificate_type")} /></label>
        <label>Payment <input value={form.payment_type} onChange={set("payment_type")} /></label>
        <label>Issue Date <input type="date" value={form.issue_date} onChange={set("issue_date")} /></label>
        <label>Expiry Date <input type="date" value={form.expiration_date} onChange={set("expiration_date")} /></label>
        <label>File <input type="file" onChange={(e)=>setFile(e.target.files[0])} /></label>
        <button type="submit">Save</button>
        {msg && <span>{msg}</span>}
      </form>
    </div>
  );
}

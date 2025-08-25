// frontend/src/pages/AccountSettings.jsx
import React, { useEffect, useState } from "react";
import { getMe, updateMe } from "../api";

const CURRENT_USER_ID =
  import.meta.env.VITE_USER_ID ||
  (typeof localStorage !== "undefined" ? localStorage.getItem("user_id") : "");

export default function AccountSettings() {
  const [form, setForm] = useState({
    name: "", email: "", role: "",
    designation: "", region: "", job_location: "", team: ""
  });
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    (async () => {
      try {
        if (!CURRENT_USER_ID) {
          setMsg("Set VITE_USER_ID or ensure user_id is in localStorage.");
          setLoading(false);
          return;
        }
        const me = await getMe(CURRENT_USER_ID);
        setForm(me);
      } catch {
        setMsg("Failed to load profile.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async () => {
    try {
      setMsg("");
      const updated = await updateMe(CURRENT_USER_ID, {
        name: form.name,
        email: form.email,
        designation: form.designation,
        region: form.region,
        job_location: form.job_location,
        team: form.team,
      });
      setForm(updated);
      setMsg("✅ Profile updated");
    } catch (e) {
      setMsg("❌ " + e.message);
    }
  };

  if (loading) return <div>Loading…</div>;

  return (
    <div style={{ fontFamily: "Inter, system-ui", maxWidth: 720 }}>
      <h2>Account Settings</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16 }}>
        <Field label="Name"><input value={form.name || ""} onChange={set("name")} /></Field>
        <Field label="Email"><input type="email" value={form.email || ""} onChange={set("email")} /></Field>
        <Field label="Role" readOnly><input value={form.role || ""} readOnly /></Field>
        <Field label="Designation"><input value={form.designation || ""} onChange={set("designation")} /></Field>
        <Field label="Region"><input value={form.region || ""} onChange={set("region")} /></Field>
        <Field label="Job Location"><input value={form.job_location || ""} onChange={set("job_location")} /></Field>
        <Field label="Team"><input value={form.team || ""} onChange={set("team")} /></Field>
      </div>

      <div style={{ marginTop: 16, display: "flex", gap: 12, alignItems: "center" }}>
        <button onClick={save}>Save Changes</button>
        {msg && <span>{msg}</span>}
      </div>
    </div>
  );
}

function Field({ label, readOnly, children }) {
  return (
    <label style={{ display: "grid", gap: 6 }}>
      <span style={{ fontSize: 12, color: "#555" }}>{label}</span>
      <div style={{ opacity: readOnly ? 0.7 : 1 }}>{children}</div>
    </label>
  );
}

// frontend/src/pages/AccountOperation.jsx
import React, { useState } from "react";
import { changePassword, signOut } from "../api";

const CURRENT_USER_ID =
  import.meta.env.VITE_USER_ID ||
  (typeof localStorage !== "undefined" ? localStorage.getItem("user_id") : "");

export default function AccountOperation() {
  const [oldPwd, setOldPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setMsg("");
    if (!CURRENT_USER_ID) {
      setMsg("No user_id found. Login first.");
      return;
    }
    if (newPwd.length < 8) {
      setMsg("New password must be at least 8 characters.");
      return;
    }
    try {
      setBusy(true);
      await changePassword({ user_id: CURRENT_USER_ID, old_password: oldPwd, new_password: newPwd });
      setMsg("✅ Password changed");
      setOldPwd("");
      setNewPwd("");
    } catch (e2) {
      setMsg("❌ " + e2.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ fontFamily: "Inter, system-ui", maxWidth: 520 }}>
      <h2>Account Operation</h2>

      <section style={{ border: "1px solid #eee", borderRadius: 12, padding: 16, marginBottom: 16 }}>
        <h3 style={{ marginTop: 0 }}>Change Password</h3>
        <form onSubmit={submit} style={{ display: "grid", gap: 12 }}>
          <label>
            <div style={{ fontSize: 12, color: "#555" }}>Old Password</div>
            <input type="password" value={oldPwd} onChange={(e) => setOldPwd(e.target.value)} />
          </label>
          <label>
            <div style={{ fontSize: 12, color: "#555" }}>New Password (min 8 chars)</div>
            <input type="password" value={newPwd} onChange={(e) => setNewPwd(e.target.value)} />
          </label>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <button type="submit" disabled={busy}>{busy ? "Saving…" : "Update Password"}</button>
            {msg && <span>{msg}</span>}
          </div>
          <div style={{ fontSize: 12, color: "#666" }}>
            Tip: if no password was set, use <code>setme</code> as the Old Password the first time.
          </div>
        </form>
      </section>

      <section style={{ border: "1px solid #eee", borderRadius: 12, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>Sign Out</h3>
        <p style={{ marginTop: 0 }}>Clears session and sends you to the login page.</p>
        <button onClick={signOut}>Sign Out</button>
      </section>
    </div>
  );
}

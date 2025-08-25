// frontend/src/pages/Login.jsx
import React, { useState } from "react";
import { login } from "../api";

export default function Login() {
  const [email, setEmail] = useState("sushant@example.com"); // demo defaults
  const [password, setPassword] = useState("admin123");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setMsg("");
    try {
      setBusy(true);
      await login(email, password);
      window.location.href = "/"; // go Home after login
    } catch (e2) {
      setMsg("❌ " + e2.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ fontFamily: "Inter, system-ui", display:"grid", placeItems:"center", minHeight:"100vh" }}>
      <form onSubmit={submit} style={{ width: 340, border:"1px solid #eee", borderRadius:12, padding:20, boxShadow:"0 2px 6px rgba(0,0,0,0.05)" }}>
        <h2 style={{ marginTop:0 }}>Sign in</h2>
        <label style={{ display:"grid", gap:6, marginBottom:12 }}>
          <span style={{ fontSize:12, color:"#555" }}>Email</span>
          <input type="email" value={email} onChange={(e)=>setEmail(e.target.value)} />
        </label>
        <label style={{ display:"grid", gap:6, marginBottom:16 }}>
          <span style={{ fontSize:12, color:"#555" }}>Password</span>
          <input type="password" value={password} onChange={(e)=>setPassword(e.target.value)} />
        </label>
        <button type="submit" disabled={busy} style={{ width:"100%" }}>{busy ? "Signing in…" : "Sign in"}</button>
        {msg && <div style={{ marginTop:12 }}>{msg}</div>}
      </form>
    </div>
  );
}

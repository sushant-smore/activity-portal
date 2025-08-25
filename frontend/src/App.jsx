// frontend/src/App.jsx
import React from "react";
import { Routes, Route, Link, Navigate, useLocation } from "react-router-dom";
import Dashboard from "./pages/Dashboard.jsx";
import ActivityRecords from "./pages/ActivityRecords.jsx";
import Projects from "./pages/Projects.jsx";
import Certificates from "./pages/CertificateRecords.jsx";
import AddActivity from "./pages/AddActivity.jsx";
import AddCertificate from "./pages/AddCertificate.jsx";
import AccountSettings from "./pages/AccountSettings.jsx";
import AccountOperation from "./pages/AccountOperation.jsx";
import Login from "./pages/Login.jsx";
import { signOut, getToken } from "./api.js";

function RequireAuth({ children }) {
  const token = getToken();
  const loc = useLocation();
  if (!token) return <Navigate to="/login" replace state={{ from: loc }} />;
  return children;
}

export default function App() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "260px 1fr", height: "100vh" }}>
      {/* Sidebar */}
      <aside style={{ borderRight: "1px solid #eee", padding: 16 }}>
        <h3>Activity Portal</h3>
        <nav style={{ display: "grid", gap: 8 }}>
          <Link to="/">Home</Link>
          <Link to="/activities">Activity Records</Link>
          <Link to="/projects">Project Records</Link>
          <Link to="/certificates">Certificate Records</Link>
          <hr />
          <Link to="/add-activity">Add Activity</Link>
          <Link to="/add-certificate">Add Certificate</Link>
          <hr />
          <Link to="/account">Account Settings</Link>
          <Link to="/account-operation">Account Operation</Link>
          <button
            style={{ textAlign: "left", background: "none", border: "none", padding: 0, color: "crimson", cursor: "pointer" }}
            onClick={signOut}
          >
            Sign Out
          </button>
        </nav>
      </aside>

      {/* Main content */}
      <main style={{ padding: 16, overflow: "auto" }}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<RequireAuth><Dashboard /></RequireAuth>} />
          <Route path="/activities" element={<RequireAuth><ActivityRecords /></RequireAuth>} />
          <Route path="/projects" element={<RequireAuth><Projects /></RequireAuth>} />
          <Route path="/certificates" element={<RequireAuth><Certificates /></RequireAuth>} />
          <Route path="/add-activity" element={<RequireAuth><AddActivity /></RequireAuth>} />
          <Route path="/add-certificate" element={<RequireAuth><AddCertificate /></RequireAuth>} />
          <Route path="/account" element={<RequireAuth><AccountSettings /></RequireAuth>} />
          <Route path="/account-operation" element={<RequireAuth><AccountOperation /></RequireAuth>} />
        </Routes>
      </main>
    </div>
  );
}

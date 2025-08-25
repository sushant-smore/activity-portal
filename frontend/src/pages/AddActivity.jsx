// frontend/src/pages/AddActivity.jsx
import React, { useEffect, useState } from "react";
import { getMeta, createActivity } from "../api";

export default function AddActivity() {
  const [meta, setMeta] = useState({});
  const [form, setForm] = useState({
    activity_date: "",
    type: "DEMO",
    converted: false,
    oem_id: "",
    business_manager_id: "",
    region_id: "",
    tier_id: "",
    vertical_id: "",
    lead_id: "",
    partner_id: "",
    product_id: "",
  });
  const [msg, setMsg] = useState("");

  useEffect(() => {
    getMeta().then(setMeta);
  }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try {
      await createActivity(form);
      setMsg("✅ Activity created");
    } catch (err) {
      setMsg("❌ " + err.message);
    }
  };

  return (
    <div>
      <h2>Add Activity</h2>
      <form onSubmit={submit} style={{ display: "grid", gap: 12, maxWidth: 400 }}>
        <label>
          Date
          <input type="date" value={form.activity_date} onChange={set("activity_date")} required />
        </label>
        <label>
          Type
          <select value={form.type} onChange={set("type")}>
            <option value="DEMO">DEMO</option>
            <option value="POC">POC</option>
          </select>
        </label>
        <label>
          Converted
          <input type="checkbox" checked={form.converted} onChange={(e)=>setForm({...form, converted:e.target.checked})}/>
        </label>

        <Select label="OEM" field="oem_id" meta={meta.oems} value={form.oem_id} set={set} />
        <Select label="Business Manager" field="business_manager_id" meta={meta.businessManagers} value={form.business_manager_id} set={set} />
        <Select label="Region" field="region_id" meta={meta.regions} value={form.region_id} set={set} />
        <Select label="Tier" field="tier_id" meta={meta.tiers} value={form.tier_id} set={set} />
        <Select label="Vertical" field="vertical_id" meta={meta.verticals} value={form.vertical_id} set={set} />
        <Select label="Lead" field="lead_id" meta={meta.leads} value={form.lead_id} set={set} />
        <Select label="Partner" field="partner_id" meta={meta.partners} value={form.partner_id} set={set} />
        <Select label="Product" field="product_id" meta={meta.products} value={form.product_id} set={set} />

        <button type="submit">Save</button>
        {msg && <span>{msg}</span>}
      </form>
    </div>
  );
}

function Select({ label, field, meta, value, set }) {
  return (
    <label>
      {label}
      <select value={value} onChange={set(field)}>
        <option value="">--</option>
        {meta?.map((m) => (
          <option key={m.id} value={m.id}>{m.name}</option>
        ))}
      </select>
    </label>
  );
}

import { useState } from "react";

export default function PlanDetails({ planId, onBack }) {
  const [form, setForm] = useState({
    dateTime: "",
    durationInMinutes: "",
    exerciseType: "RUNNING",
    zone: "ZONE2",
    title: "",
    notes: ""
  });

  function handleChange(e) {
  const { name, value } = e.target;

  setForm({
    ...form,
    [name]: value
  });
}

  async function createSession() {
  if (!form.dateTime) {
    alert("Please select a date");
    return;
  }

  const payload = {
    ...form,
    durationInMinutes: Number(form.durationInMinutes),
    dateTime: new Date(form.dateTime).toISOString()
  };

  try {
    const res = await fetch(`http://localhost:7070/api/v1/sessions/plan/${planId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`
      },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      console.error("Failed to create session");
      return;
    }

    console.log("Created session");

  } catch (err) {
    console.error("Crash:", err);
  }
}

  return (
    <div style={{ padding: 20 }}>
      <button onClick={onBack}>← Back</button>

      <h2>Plan {planId}</h2>

      <h3>Create Session</h3>

      <input
        type="datetime-local"
        name="dateTime"
        value={form.dateTime}
        onChange={handleChange}
      />

      <input
        name="durationInMinutes"
        placeholder="duration(in minutes)"
        min="0"
        step="1"
        value={form.durationInMinutes}
        onChange={handleChange}
      />

      <select
        name="exerciseType"
        value={form.exerciseType}
        onChange={handleChange}
      >
        <option value="RUNNING">Running</option>
        <option value="CYCLING">Cycling</option>
        <option value="SWIMMING">Swimming</option>
      </select>

      <select name="zone" value={form.zone} onChange={handleChange}>
        <option value="ZONE1">Zone 1</option>
        <option value="ZONE2">Zone 2</option>
        <option value="ZONE3">Zone 3</option>
        <option value="ZONE4">Zone 4</option>
        <option value="ZONE5">Zone 5</option>
        <option value="REST">Rest</option>
      </select>

      <input name="title" placeholder="Title" onChange={handleChange} />
      <input name="notes" placeholder="Notes" onChange={handleChange} />

      <button onClick={createSession}>Create session</button>
    </div>
  );
}
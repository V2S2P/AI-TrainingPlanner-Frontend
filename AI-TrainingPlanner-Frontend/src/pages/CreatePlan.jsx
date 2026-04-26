import { useState } from "react";

export default function CreatePlan({ onBack }) { 
  const [name, setName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [message, setMessage] = useState("");

  const createPlan = async () => {
  if (!name || !startDate || !endDate) {
    setMessage("Please fill all fields");
    return;
  }

  const res = await fetch("http://localhost:7070/api/v1/plans/my", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
    body: JSON.stringify({ name, startDate, endDate }),
  });

  if (!res.ok) {
    setMessage("Failed to create plan");
    return;
  }

  const data = await res.json();
  setMessage(`Plan created: ${data.name}`);

  onBack(true); // 👈 triggers refresh

  // reset (optional, since you navigate away)
  setName("");
  setStartDate("");
  setEndDate("");
};

  return (
    <div style={{ padding: 20 }}>
      <h2>Create Training Plan</h2>

      <div style={{ display: "flex", flexDirection: "column", gap: 10, maxWidth: 300 }}>
        <input
          placeholder="Plan name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
        />

        <input
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
        />

        <button onClick={createPlan}>Create Plan</button>

        {message && <p>{message}</p>}
      </div>
      <button onClick={onBack}>← Back</button>
    </div>
  );
}
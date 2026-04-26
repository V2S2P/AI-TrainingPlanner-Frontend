import { useState, useEffect } from "react";

export default function Dashboard({ onLogout, onNavigate, refreshPlans, onPlansRefreshed }) {
  const [chat, setChat] = useState([]);
  const [pendingAction, setPendingAction] = useState(null);
  const [input, setInput] = useState("");
  const [sessions, setSessions] = useState([]);
  const [pageTitle, setPageTitle] = useState("Dashboard");
  const [plans, setPlans] = useState([]);

  useEffect(() => {
    const fetchSessions = async () => {
      const res = await fetch("http://localhost:7070/api/v1/sessions/my", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      const data = await res.json();
      setSessions(data);
    };

    fetchSessions();
  }, []);

useEffect(() => {
  const fetchPlans = async () => {
    const res = await fetch("http://localhost:7070/api/v1/plans/my", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });

    const data = await res.json();
    setPlans(data);

    // tell parent we're done refreshing
    if (refreshPlans) {
      onPlansRefreshed();
    }
  };

  fetchPlans();
}, [refreshPlans]);

  const groupByDate = (sessions) => {
  return sessions.reduce((acc, session) => {
    if (!session.dateTime) return acc;

    const dateObj = new Date(session.dateTime);

    // 🚨 guard against invalid dates
    if (isNaN(dateObj.getTime())) {
      console.warn("Invalid date from backend:", session.dateTime);
      return acc;
    }

    const date = dateObj.toISOString().split("T")[0];

    if (!acc[date]) acc[date] = [];
    acc[date].push(session);

    return acc;
  }, {});
};

  const sortSessions = (list) =>
    [...list].sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime));

  const getWeekDays = () => {
    const today = new Date();
    const start = new Date(today);
    start.setDate(today.getDate() - today.getDay());

    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d.toISOString().split("T")[0];
    });
  };

  const sendMessage = async () => {
    if (!input.trim()) return;

    const question = input;
    setInput("");

    const res = await fetch("http://localhost:7070/api/v1/ai/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify({ question }),
    });

    const data = await res.json();

    setChat((prev) => [
      ...prev,
      { role: "user", text: question },
      { role: "ai", text: data.message },
    ]);

    setPendingAction(data.action);
  };

  const confirmAction = async () => {
    await fetch("http://localhost:7070/api/v1/ai/confirm", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify(pendingAction),
    });

    setPendingAction(null);
  };

  const rejectAction = () => setPendingAction(null);

  const weekDays = getWeekDays();
  const grouped = groupByDate(sessions);

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div style={{ display: "flex", height: "100vh" }}>
        <h2>{pageTitle}</h2>
      {/* LEFT - CALENDAR */}
      <div style={{ flex: 2, padding: 20, borderRight: "1px solid #ddd" }}>
        <h2>Training Calendar</h2>

        {/* HEADER */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 8, marginBottom: 10 }}>
          {weekDays.map((date, i) => (
            <div key={date} style={{ textAlign: "center", fontWeight: "bold" }}>
              {dayNames[i]}
              <div style={{ fontSize: 12, opacity: 0.6 }}>
                {date.split("-")[2]}
              </div>
            </div>
          ))}
        </div>

        {/* BODY */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 8 }}>
          {weekDays.map((date) => {
            const daySessions = sortSessions(grouped[date] || []);
            console.log("Sessions:", sessions);

            return (
              <div
                key={date}
                style={{
                  border: "1px solid #ddd",
                  borderRadius: 8,
                  minHeight: 120,
                  padding: 6,
                  background: "#fff",
                }}
              >
                {daySessions.length === 0 && (
                  <div style={{ fontSize: 12, opacity: 0.4 }}>
                    No sessions
                  </div>
                )}

                {daySessions.map((s) => (
                  <div
                    key={s.id}
                    style={{
                      background: "#e8f0ff",
                      borderLeft: "4px solid #4f7cff",
                      padding: 6,
                      marginBottom: 6,
                      borderRadius: 4,
                    }}
                  >
                    <div style={{ fontSize: 13, fontWeight: 600 }}>
                      {s.title}
                    </div>

                    {s.dateTime && (
  <div style={{ fontSize: 11, opacity: 0.7 }}>
    {new Date(s.dateTime).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })} • {s.durationInMinutes} min
  </div>
)}

                    <div style={{ fontSize: 11, opacity: 0.6 }}>
                      {s.zone}
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      {/* CENTER - CHAT */}
      <div style={{ flex: 3, padding: 20, display: "flex", flexDirection: "column" }}>
        <h2>AI Coach</h2>

        <div
          style={{
            flex: 1,
            border: "1px solid #ccc",
            marginBottom: 10,
            overflowY: "auto",
            padding: 10,
          }}
        >
          {chat.map((msg, i) => (
            <div
              key={i}
              style={{
                textAlign: msg.role === "user" ? "right" : "left",
                marginBottom: 10,
              }}
            >
              <b>{msg.role}:</b> {msg.text}
            </div>
          ))}
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask your AI coach..."
            style={{ flex: 1 }}
          />
          <button onClick={sendMessage}>Send</button>
        </div>
      </div>

      {/* RIGHT - ACTION PANEL */}
<div style={{ flex: 2, padding: 20, borderLeft: "1px solid #ddd" }}>
  <h2>AI Action</h2>

  <div style={{ border: "1px solid #ccc", padding: 10 }}>
    {pendingAction ? (
      <>
        <pre>{JSON.stringify(pendingAction, null, 2)}</pre>
        <button onClick={confirmAction}>Confirm</button>
        <button onClick={rejectAction}>Reject</button>
      </>
    ) : (
      <p>No pending action</p>
    )}

    <h3>My Plans</h3>

{plans.length === 0 && <p>No plans yet</p>}

{plans.map((plan) => (
  <div
    key={plan.id}
    onClick={() => onNavigate({ type: "plan-details", planId: plan.id })}
    style={{
      border: "1px solid #ddd",
      padding: 8,
      marginBottom: 6,
      borderRadius: 6,
      cursor: "pointer",
    }}
  >
    <b>{plan.name}</b>
    <div style={{ fontSize: 12 }}>
      {plan.startDate} → {plan.endDate}
    </div>
  </div>
))}
  </div>

  <hr />

  {/* ACTION BUTTONS */}
<div style={{ display: "flex", gap: 10, marginBottom: 10 }}>
  <button
    onClick={() => {
      setPageTitle("Create Plan");
      onNavigate({ type: "create-plan" });
    }}
  >
    + Create Plan
  </button>

  <button onClick={onLogout}>
    Logout
  </button>
</div>
</div>
    </div>
    );
}

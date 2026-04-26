import { useState, useEffect } from "react";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import CreatePlan from "./pages/CreatePlan";
import PlanDetails from "./pages/PlanDetails";

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [page, setPage] = useState({ type: "dashboard" });
  const [refreshPlans, setRefreshPlans] = useState(false);

const handleBack = (shouldRefresh) => {
  setPage({ type: "dashboard" }); // ✅ object, not string
  if (shouldRefresh) setRefreshPlans(true);
};

  const handleLogin = (jwt) => {
    localStorage.setItem("token", jwt);
    setToken(jwt);
  };

  const logout = () => {
  localStorage.removeItem("token");
  setToken(null);
  setPage({ type: "dashboard" }); // ✅
};

  if (!token) {
  return <Login onLogin={handleLogin} />;
}

if (page.type === "create-plan") {
  return <CreatePlan onBack={handleBack} />;
}

if (page.type === "plan-details") {
  return (
    <PlanDetails
      planId={page.planId}
      onBack={handleBack}
    />
  );
}

return (
  <Dashboard
    refreshPlans={refreshPlans}
    onLogout={logout}
    onNavigate={setPage}
    onPlansRefreshed={() => setRefreshPlans(false)}
  />
);
}
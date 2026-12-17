import { useState } from "react";
import Landing from "./Landing";
import Auth from "./Auth";
import Dashboard from "./Dashboard";
import "./App.css";

const KEY = "shiftsync_user";

function loadUser() {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

export default function App() {
  const [user, setUser] = useState(loadUser);
  const [view, setView] = useState("landing");
  const [mode, setMode] = useState("signin");

  const handleLogin = (u) => {
    try { localStorage.setItem(KEY, JSON.stringify(u)); } catch { /* ignore */ }
    setUser(u);
  };

  const handleLogout = () => {
    try { localStorage.removeItem(KEY); } catch { /* ignore */ }
    setUser(null);
    setView("landing");
  };

  const goAuth = (m) => {
    setMode(m);
    setView("auth");
  };

  if (user) return <Dashboard user={user} onLogout={handleLogout} />;

  if (view === "auth") {
    return (
      <Auth
        mode={mode}
        setMode={setMode}
        onBack={() => setView("landing")}
        onLogin={handleLogin}
      />
    );
  }

  return <Landing onSignIn={() => goAuth("signin")} onSignUp={() => goAuth("signup")} />;
}
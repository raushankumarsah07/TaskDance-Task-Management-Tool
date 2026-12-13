import { useEffect, useState } from "react";
import AuthScreen from "./AuthScreen.jsx";
import Dashboard from "./Dashboard.jsx";
import { getCurrentUser, signOut } from "./api.js";

export default function App() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [authError, setAuthError] = useState("");
  const [sessionError, setSessionError] = useState("");

  useEffect(() => {
    getCurrentUser()
      .then(setUser)
      .catch((error) => {
        if (error.status !== 401) setAuthError(error.message);
      })
      .finally(() => setReady(true));
  }, []);

  const handleSignOut = async () => {
    try {
      await signOut();
      setUser(null);
      setSessionError("");
    } catch (error) {
      setSessionError(error.message);
    }
  };

  const handleUnauthorized = () => {
    setUser(null);
    setAuthError("Your session has ended. Please sign in again.");
  };

  if (!ready) {
    return <main className="auth-loading"><span className="auth-loading-orb" /><p>Finding your rhythm...</p></main>;
  }

  if (!user) {
    return <AuthScreen onAuthenticated={(authenticatedUser) => { setUser(authenticatedUser); setAuthError(""); }} initialError={authError} />;
  }

  return <Dashboard user={user} onSignOut={handleSignOut} onUnauthorized={handleUnauthorized} sessionError={sessionError} />;
}

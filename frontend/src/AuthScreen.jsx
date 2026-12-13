import { useState } from "react";
import { signIn, signUp } from "./api.js";
import "./auth.css";

export default function AuthScreen({ onAuthenticated, initialError = "" }) {
  const [mode, setMode] = useState("signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(initialError);
  const [busy, setBusy] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    setPassword("");
    setConfirmPassword("");
  };

  const onSceneMove = (event) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    setTilt({ x: y * -9, y: x * 11 });
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (mode === "signup" && password !== confirmPassword) {
      setError("Those passwords don’t match yet.");
      return;
    }

    setBusy(true);
    try {
      const user = mode === "signup"
        ? await signUp({ name, email, password })
        : await signIn({ email, password });
      onAuthenticated(user);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-showcase">
        <a className="auth-brand" href="#" onClick={(event) => event.preventDefault()}>
          <span className="auth-brand-mark">✳</span>
          <span>task<span>dance</span></span>
        </a>

        <div className="showcase-copy">
          <span className="auth-eyebrow"><i /> A CALMER WAY TO GET THINGS DONE</span>
          <h1>Make your<br />next move<br /><span>your best one.</span></h1>
          <p>Make space for your ideas. Find your rhythm. Get there one little win at a time.</p>
        </div>

        <div className="auth-scene" onPointerMove={onSceneMove} onPointerLeave={() => setTilt({ x: 0, y: 0 })}>
          <div className="scene-glow" />
          <div className="scene-ring scene-ring-back" />
          <div className="scene-ring scene-ring-front" />
          <div className="scene-orb orb-one" />
          <div className="scene-orb orb-two" />
          <div className="hero-stack" style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}>
            <div className="hero-note-card note-back">
              <span className="note-spark">✦</span>
              <span className="note-skeleton"><i /><i /><i /></span>
            </div>
            <div className="hero-note-card note-front">
              <span className="floating-label">TODAY’S FOCUS</span>
              <div className="hero-task-row"><span className="hero-task-check">✓</span><span>Make it happen</span></div>
              <div className="hero-task-row"><span className="hero-task-check">✓</span><span>Find your flow</span></div>
              <div className="hero-task-row task-pending"><span className="hero-task-check" /><span>Celebrate the little wins</span></div>
              <div className="hero-card-foot"><span><i /> 2 of 3 in motion</span><span className="hero-progress"><i /></span></div>
            </div>
            <div className="float-chip chip-spark">✳</div>
            <div className="float-chip chip-count"><span>02</span><small>little wins</small></div>
          </div>
        </div>

        <div className="showcase-foot"><span>01</span><i /><span>MAKE PROGRESS FEEL GOOD</span></div>
      </section>

      <section className="auth-panel">
        <div className="auth-panel-top"><span>Already have a workspace?</span><button type="button" onClick={() => switchMode("login")}>Sign in <span>↗</span></button></div>
        <div className="auth-card-wrap">
          <div className="auth-form-intro">
            <span className="form-step">{mode === "signup" ? "YOUR SPACE STARTS HERE" : "GOOD TO SEE YOU AGAIN"}</span>
            <h2>{mode === "signup" ? <>A fresh start<br />looks good on you.</> : <>Welcome<br />back to your flow.</>}</h2>
            <p>{mode === "signup" ? "Create an account and make room for what matters." : "Sign in and pick up right where you left off."}</p>
          </div>

          <div className="auth-tabs" role="tablist" aria-label="Account options">
            <button type="button" role="tab" aria-selected={mode === "signup"} className={mode === "signup" ? "selected" : ""} onClick={() => switchMode("signup")}>Create account</button>
            <button type="button" role="tab" aria-selected={mode === "login"} className={mode === "login" ? "selected" : ""} onClick={() => switchMode("login")}>Sign in</button>
          </div>

          <form className="auth-form" onSubmit={submit}>
            {mode === "signup" && (
              <label className="auth-field">
                <span>Your name</span>
                <input type="text" name="name" autoComplete="name" placeholder="How should we call you?" value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={40} required />
              </label>
            )}
            <label className="auth-field">
              <span>Email address</span>
              <input type="email" name="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={254} required />
            </label>
            <label className="auth-field">
              <span>Password</span>
              <span className="password-input">
                <input type={showPassword ? "text" : "password"} name="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} placeholder={mode === "signup" ? "At least 8 characters" : "Enter your password"} value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} maxLength={72} required />
                <button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? "Hide" : "Show"}</button>
              </span>
            </label>
            {mode === "signup" && (
              <label className="auth-field">
                <span>Confirm password</span>
                <input type={showPassword ? "text" : "password"} name="confirm-password" autoComplete="new-password" placeholder="Type it one more time" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} minLength={8} maxLength={72} required />
              </label>
            )}
            {error && <p className="auth-error" role="alert">{error}</p>}
            <button className="auth-submit" type="submit" disabled={busy}>
              <span>{busy ? "One moment..." : mode === "signup" ? "Create my account" : "Sign in to TaskDance"}</span>
              <span className="submit-arrow">{busy ? "···" : "↗"}</span>
            </button>
          </form>

          <p className="auth-switch">{mode === "signup" ? "Already dancing with us?" : "New to TaskDance?"} <button type="button" onClick={() => switchMode(mode === "signup" ? "login" : "signup")}>{mode === "signup" ? "Sign in" : "Create an account"}</button></p>
          <div className="auth-security"><span className="security-lock">⌑</span><span>Passwords are securely hashed. Your session is stored in MongoDB.</span></div>
        </div>
        <div className="auth-panel-footer"><span>© TaskDance</span><span>Small steps. Big things.</span></div>
      </section>
    </main>
  );
}

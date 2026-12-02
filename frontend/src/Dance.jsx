// Kinetic typography: every letter is its own element so it can move on its own.
export default function Dance({ text, mode = "hover", fallen = false }) {
  return (
    <span className={`dance ${mode} ${fallen ? "fallen" : ""}`} aria-label={text}>
      {[...text].map((ch, i) => (
        <span key={i} aria-hidden="true" style={{ "--i": i, "--r": (i % 2 ? 1 : -1) * (6 + (i % 5) * 4) + "deg" }}>
          {ch === " " ? "\u00A0" : ch}
        </span>
      ))}
    </span>
  );
}

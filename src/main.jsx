import React from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

function App() {
  return (
    <main className="container">
      <p className="eyebrow">HANDS-ON CI/CD LAB</p>
      <h1>GitHub Actions: Artifacts & Job Outputs</h1>
      <p className="intro">
        This React app is intentionally simple. The interesting part is how
        GitHub Actions builds it, saves the build files, and passes information
        between jobs.
      </p>

      <section className="card">
        <h2>What is being built?</h2>
        <p>
          Vite turns the source code in <code>src/</code> into static production
          files in the <code>dist/</code> directory.
        </p>
        <div className="flow">
          <span>React source</span><b>→</b><span>npm run build</span>
          <b>→</b><span>dist/ files</span><b>→</b><span>Uploaded artifact</span>
        </div>
      </section>

      <section className="grid">
        <article className="card">
          <h2>Artifact</h2>
          <p>A file or collection of files produced by a workflow run.</p>
          <ul>
            <li>Examples: compiled app, test report, package, log bundle.</li>
            <li>Use it when a later job needs actual files.</li>
            <li>Upload and download it with the artifact actions.</li>
          </ul>
        </article>
        <article className="card">
          <h2>Job output</h2>
          <p>A small string value exposed by one job to dependent jobs.</p>
          <ul>
            <li>Examples: version, environment name, artifact name.</li>
            <li>Use it to communicate decisions or metadata.</li>
            <li>Read it through <code>needs.job_id.outputs.name</code>.</li>
          </ul>
        </article>
      </section>
      <footer>Open the repository README and .github/workflows/ci.yml to follow the lab.</footer>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
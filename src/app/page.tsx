import type { Metadata } from "next";
import { Playground } from "@/features/playground/Playground";

export const metadata: Metadata = {
  title: "Email Failover Playground",
};

export default function HomePage() {
  return (
    <main className="site-shell">
      <header className="hero">
        <div className="hero-copy">
          <p className="brand">EFPlayground</p>
          <h1>See exactly when email failover is safe.</h1>
          <p className="hero-summary">
            Explore provider priority, definitive failures, and ambiguous acceptance through
            deterministic simulations. Nothing is sent to a real provider.
          </p>
        </div>
        <div className="simulation-notice" role="note" aria-label="Simulation safety notice">
          <span className="notice-icon" aria-hidden="true">
            ◇
          </span>
          <div>
            <strong>Simulation only</strong>
            <p>No accounts, credentials, network calls, or real email delivery.</p>
          </div>
        </div>
      </header>

      <Playground />

      <footer className="site-footer">
        <p>
          EFPlayground is an independent project. Results describe a simulation, not actual provider
          delivery.
        </p>
      </footer>
    </main>
  );
}

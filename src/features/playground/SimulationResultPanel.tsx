import type { AttemptHistoryEntry, AttemptOutcome, SimulationResult } from "@/lib/simulation/types";

interface SimulationResultPanelProps {
  result: SimulationResult | null;
}

const STATUS_LABELS: Record<SimulationResult["status"], string> = {
  "simulated-success": "Simulated success",
  "simulated-failure": "Simulated failure",
  "simulated-ambiguous": "Simulated ambiguous outcome",
  "no-eligible-providers": "No eligible simulated provider",
};

const OUTCOME_LABELS: Record<AttemptOutcome, string> = {
  success: "Simulated success",
  failure: "Simulated failure",
  unavailable: "Simulated unavailable",
  timeout: "Simulated timeout",
  ambiguous: "Simulated ambiguous result",
};

export function SimulationResultPanel({ result }: SimulationResultPanelProps) {
  if (!result) {
    return (
      <section className="panel result-panel empty-result" aria-labelledby="result-panel-heading">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">Outcome</p>
            <h2 id="result-panel-heading">Simulation result</h2>
          </div>
          <span className="simulation-chip">Simulation only</span>
        </div>
        <p>Run a scenario to see the simulated attempt sequence and failover decision.</p>
      </section>
    );
  }

  return (
    <section className="panel result-panel" aria-labelledby="result-panel-heading">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Outcome</p>
          <h2 id="result-panel-heading">Simulation result</h2>
        </div>
        <span className="simulation-chip">Simulation only</span>
      </div>

      <div className={`result-summary status-${result.status}`} role="status" aria-live="polite">
        <span className="result-label">{STATUS_LABELS[result.status]}</span>
        <p>{result.reason}</p>
        <span className="attempt-count">
          {result.attempts.length} {result.attempts.length === 1 ? "attempt" : "attempts"}
        </span>
      </div>

      {result.attempts.length > 0 ? (
        <ol className="attempt-list" aria-label="Simulated provider attempt history">
          {result.attempts.map((attempt) => (
            <AttemptEntry
              key={`${attempt.providerId}-${attempt.attemptNumber}`}
              attempt={attempt}
            />
          ))}
        </ol>
      ) : (
        <p className="muted-message">No provider was attempted.</p>
      )}
    </section>
  );
}

function AttemptEntry({ attempt }: { attempt: AttemptHistoryEntry }) {
  return (
    <li className={`attempt-entry outcome-${attempt.outcome}`}>
      <div className="attempt-marker" aria-hidden="true">
        {attempt.attemptNumber}
      </div>
      <div>
        <div className="attempt-title">
          <h3>{attempt.providerName}</h3>
          <span className="attempt-outcome">{OUTCOME_LABELS[attempt.outcome]}</span>
        </div>
        <p>{attempt.message}</p>
        <p className="attempt-decision">{attempt.decisionReason}</p>
      </div>
    </li>
  );
}

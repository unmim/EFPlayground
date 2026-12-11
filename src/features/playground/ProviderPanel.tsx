import type { ProviderConfig } from "@/lib/simulation/types";

interface ProviderPanelProps {
  providers: readonly ProviderConfig[];
  onToggle: (providerId: string) => void;
  onMove: (providerId: string, direction: "earlier" | "later") => void;
}

export function ProviderPanel({ providers, onToggle, onMove }: ProviderPanelProps) {
  const orderedProviders = [...providers].sort((left, right) => left.priority - right.priority);

  return (
    <section className="panel" aria-labelledby="provider-panel-heading">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Route</p>
          <h2 id="provider-panel-heading">Simulated providers</h2>
        </div>
        <span className="count-badge">{orderedProviders.length} providers</span>
      </div>
      <p className="panel-intro">
        Lower priority numbers are attempted first. Disabled providers are skipped without an
        attempt.
      </p>

      <ol className="provider-list" aria-label="Provider priority order">
        {orderedProviders.map((provider, index) => (
          <li className="provider-row" key={provider.id}>
            <div className="provider-order" aria-hidden="true">
              {index + 1}
            </div>
            <div className="provider-details">
              <div className="provider-title-line">
                <h3>{provider.name}</h3>
                <span className="simulation-chip">Simulated</span>
              </div>
              <p>{provider.description}</p>
              <span className="priority-label">Priority {provider.priority}</span>
            </div>
            <div className="provider-actions">
              <label className="toggle-label">
                <input
                  type="checkbox"
                  aria-label={`Enable ${provider.name}`}
                  checked={provider.enabled}
                  onChange={() => onToggle(provider.id)}
                />
                <span>{provider.enabled ? "Enabled" : "Disabled"}</span>
              </label>
              <div className="move-actions" aria-label={`Change ${provider.name} priority`}>
                <button
                  type="button"
                  className="icon-button"
                  onClick={() => onMove(provider.id, "earlier")}
                  disabled={index === 0}
                  aria-label={`Move ${provider.name} earlier`}
                >
                  <span aria-hidden="true">↑</span>
                </button>
                <button
                  type="button"
                  className="icon-button"
                  onClick={() => onMove(provider.id, "later")}
                  disabled={index === orderedProviders.length - 1}
                  aria-label={`Move ${provider.name} later`}
                >
                  <span aria-hidden="true">↓</span>
                </button>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

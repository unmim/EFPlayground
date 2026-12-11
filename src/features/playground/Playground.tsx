"use client";

import { useEffect, useRef, useState } from "react";
import { createDefaultProviderConfigs } from "@/lib/providers/catalog";
import { simulateFailover } from "@/lib/simulation/engine";
import {
  DEFAULT_SCENARIO_ID,
  getSimulationScenario,
  SIMULATION_SCENARIOS,
} from "@/lib/simulation/scenarios";
import type { ProviderConfig, SimulationResult } from "@/lib/simulation/types";
import { clearPreferences, readPreferences, writePreferences } from "@/lib/storage/preferences";
import { ProviderPanel } from "@/features/playground/ProviderPanel";
import { SimulationResultPanel } from "@/features/playground/SimulationResultPanel";

export function Playground() {
  const [providers, setProviders] = useState<ProviderConfig[]>(createDefaultProviderConfigs);
  const [scenarioId, setScenarioId] = useState<string>(DEFAULT_SCENARIO_ID);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);
  const suppressNextPersistence = useRef(false);

  useEffect(() => {
    try {
      const preferences = readPreferences(window.localStorage);
      if (preferences) {
        const storedById = new Map(
          preferences.providers.map((provider) => [provider.id, provider]),
        );
        setProviders((current) =>
          current.map((provider) => {
            const stored = storedById.get(provider.id);
            return stored
              ? { ...provider, enabled: stored.enabled, priority: stored.priority }
              : provider;
          }),
        );
        setScenarioId(preferences.scenarioId);
      }
    } catch {
      setNoticeMessage("Local preferences are unavailable in this browser.");
    } finally {
      setPreferencesLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!preferencesLoaded) {
      return;
    }
    if (suppressNextPersistence.current) {
      suppressNextPersistence.current = false;
      return;
    }

    const saved = writePreferences(window.localStorage, {
      version: 1,
      scenarioId,
      providers: providers.map((provider) => ({
        id: provider.id,
        enabled: provider.enabled,
        priority: provider.priority,
      })),
    });
    if (!saved) {
      setNoticeMessage("Local preferences could not be saved in this browser.");
    }
  }, [preferencesLoaded, providers, scenarioId]);

  function toggleProvider(providerId: string): void {
    setProviders((current) =>
      current.map((provider) =>
        provider.id === providerId ? { ...provider, enabled: !provider.enabled } : provider,
      ),
    );
    setResult(null);
  }

  function moveProvider(providerId: string, direction: "earlier" | "later"): void {
    setProviders((current) => {
      const ordered = [...current].sort((left, right) => left.priority - right.priority);
      const currentIndex = ordered.findIndex((provider) => provider.id === providerId);
      const targetIndex = direction === "earlier" ? currentIndex - 1 : currentIndex + 1;
      if (currentIndex < 0 || targetIndex < 0 || targetIndex >= ordered.length) {
        return current;
      }

      const target = ordered[targetIndex];
      const source = ordered[currentIndex];
      if (!target || !source) {
        return current;
      }

      return current.map((provider) => {
        if (provider.id === source.id) {
          return { ...provider, priority: target.priority };
        }
        if (provider.id === target.id) {
          return { ...provider, priority: source.priority };
        }
        return provider;
      });
    });
    setResult(null);
  }

  function runSimulation(): void {
    const scenario = getSimulationScenario(scenarioId);
    if (!scenario) {
      setErrorMessage("The selected scenario is not available.");
      return;
    }

    try {
      setResult(simulateFailover({ providers, scenario }));
      setErrorMessage(null);
      setNoticeMessage(null);
    } catch (error: unknown) {
      setResult(null);
      setErrorMessage(error instanceof Error ? error.message : "The simulation could not be run.");
    }
  }

  function resetPlayground(): void {
    setProviders(createDefaultProviderConfigs());
    setScenarioId(DEFAULT_SCENARIO_ID);
    setResult(null);
    setErrorMessage(null);
    setNoticeMessage("The playground was reset to its default simulated route.");
  }

  function clearLocalData(): void {
    const cleared = typeof window === "undefined" ? false : clearPreferences(window.localStorage);
    suppressNextPersistence.current = true;
    setProviders(createDefaultProviderConfigs());
    setScenarioId(DEFAULT_SCENARIO_ID);
    setResult(null);
    setErrorMessage(null);
    setNoticeMessage(
      cleared
        ? "EFPlayground's local preferences were cleared."
        : "Local preferences could not be cleared in this browser.",
    );
  }

  return (
    <div className="playground">
      <section className="panel control-panel" aria-labelledby="scenario-panel-heading">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">Experiment</p>
            <h2 id="scenario-panel-heading">Choose a deterministic scenario</h2>
          </div>
          <span className="simulation-chip">No email is sent</span>
        </div>

        <div className="scenario-controls">
          <label className="field-label" htmlFor="scenario-select">
            Simulated scenario
          </label>
          <select
            id="scenario-select"
            value={scenarioId}
            onChange={(event) => {
              setScenarioId(event.target.value);
              setResult(null);
              setErrorMessage(null);
            }}
          >
            {SIMULATION_SCENARIOS.map((scenario) => (
              <option key={scenario.id} value={scenario.id}>
                {scenario.name}
              </option>
            ))}
          </select>
          <p className="field-help">
            {getSimulationScenario(scenarioId)?.description ??
              "Choose a scenario to control the simulated provider outcomes."}
          </p>
        </div>

        <div className="button-row">
          <button type="button" className="primary-button" onClick={runSimulation}>
            Run simulation
          </button>
          <button type="button" className="secondary-button" onClick={resetPlayground}>
            Reset playground
          </button>
          <button type="button" className="text-button" onClick={clearLocalData}>
            Clear local data
          </button>
        </div>

        {errorMessage ? (
          <p className="message message-error" role="alert">
            {errorMessage}
          </p>
        ) : null}
        {noticeMessage ? (
          <p className="message" role="status">
            {noticeMessage}
          </p>
        ) : null}
      </section>

      <div className="playground-grid">
        <ProviderPanel providers={providers} onToggle={toggleProvider} onMove={moveProvider} />
        <SimulationResultPanel result={result} />
      </div>
    </div>
  );
}

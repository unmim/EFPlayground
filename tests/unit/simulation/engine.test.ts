import { describe, expect, it } from "vitest";
import { createDefaultProviderConfigs } from "@/lib/providers/catalog";
import { simulateFailover } from "@/lib/simulation/engine";
import { getSimulationScenario } from "@/lib/simulation/scenarios";
import type { ProviderConfig, SimulationScenario } from "@/lib/simulation/types";
import { SimulationConfigurationError } from "@/lib/simulation/validation";

function getScenario(id: string): SimulationScenario {
  const scenario = getSimulationScenario(id);
  if (!scenario) {
    throw new Error(`Missing test scenario: ${id}`);
  }
  return scenario;
}

function getProviders(): ProviderConfig[] {
  return createDefaultProviderConfigs();
}

describe("simulateFailover", () => {
  it("stops after a simulated primary success", () => {
    const result = simulateFailover({
      providers: getProviders(),
      scenario: getScenario("primary-success"),
    });

    expect(result.status).toBe("simulated-success");
    expect(result.attempts).toHaveLength(1);
    expect(result.attempts[0]?.providerId).toBe("northstar");
    expect(result.attempts[0]?.decision).toBe("stop");
    expect(result.reason).toContain("accepted");
  });

  it("falls back after a definitive simulated failure", () => {
    const result = simulateFailover({
      providers: getProviders(),
      scenario: getScenario("fallback-success"),
    });

    expect(result.status).toBe("simulated-success");
    expect(result.attempts).toHaveLength(2);
    expect(result.attempts[0]?.decision).toBe("continue");
    expect(result.attempts[0]?.deliveryState).toBe("not-accepted");
    expect(result.attempts[1]?.providerId).toBe("beacon");
  });

  it("reports failure after every eligible provider fails", () => {
    const result = simulateFailover({
      providers: getProviders(),
      scenario: getScenario("all-fail"),
    });

    expect(result.status).toBe("simulated-failure");
    expect(result.attempts).toHaveLength(3);
    expect(result.attempts.every((attempt) => attempt.deliveryState === "not-accepted")).toBe(true);
  });

  it("continues after a simulated provider is unavailable", () => {
    const result = simulateFailover({
      providers: getProviders(),
      scenario: getScenario("primary-unavailable"),
    });

    expect(result.status).toBe("simulated-success");
    expect(result.attempts[0]?.outcome).toBe("unavailable");
    expect(result.attempts[0]?.decision).toBe("continue");
    expect(result.attempts[1]?.providerId).toBe("beacon");
  });

  it("stops safely after a simulated timeout", () => {
    const result = simulateFailover({
      providers: getProviders(),
      scenario: getScenario("primary-timeout"),
    });

    expect(result.status).toBe("simulated-ambiguous");
    expect(result.attempts).toHaveLength(1);
    expect(result.attempts[0]?.deliveryState).toBe("unknown");
    expect(result.reason).toContain("duplicate delivery");
  });

  it("stops safely after an explicitly ambiguous simulated outcome", () => {
    const result = simulateFailover({
      providers: getProviders(),
      scenario: getScenario("primary-ambiguous"),
    });

    expect(result.status).toBe("simulated-ambiguous");
    expect(result.attempts).toHaveLength(1);
    expect(result.attempts[0]?.outcome).toBe("ambiguous");
  });

  it("skips disabled providers without recording an attempt", () => {
    const providers = getProviders().map((provider) =>
      provider.id === "northstar" ? { ...provider, enabled: false } : provider,
    );

    const result = simulateFailover({
      providers,
      scenario: getScenario("primary-success"),
    });

    expect(result.attempts).toHaveLength(1);
    expect(result.attempts[0]?.providerId).toBe("beacon");
    expect(result.attempts.some((attempt) => attempt.providerId === "northstar")).toBe(false);
  });

  it("attempts providers in ascending priority order", () => {
    const providers = getProviders().map((provider) => {
      if (provider.id === "northstar") {
        return { ...provider, priority: 2 };
      }
      if (provider.id === "beacon") {
        return { ...provider, priority: 1 };
      }
      return { ...provider, priority: 3 };
    });

    const result = simulateFailover({
      providers,
      scenario: getScenario("fallback-success"),
    });

    expect(result.attempts.map((attempt) => attempt.providerId)).toEqual(["beacon", "northstar"]);
  });

  it("produces identical results for identical inputs", () => {
    const request = {
      providers: getProviders(),
      scenario: getScenario("fallback-success"),
    };

    expect(simulateFailover(request)).toEqual(simulateFailover(request));
  });

  it("returns a safe no-provider result when every provider is disabled", () => {
    const providers = getProviders().map((provider) => ({ ...provider, enabled: false }));

    const result = simulateFailover({
      providers,
      scenario: getScenario("primary-success"),
    });

    expect(result.status).toBe("no-eligible-providers");
    expect(result.attempts).toHaveLength(0);
  });

  it("honors a policy that stops after the first attempt", () => {
    const result = simulateFailover({
      providers: getProviders(),
      scenario: getScenario("fallback-success"),
      policy: "stop-after-first-attempt",
    });

    expect(result.status).toBe("simulated-failure");
    expect(result.attempts).toHaveLength(1);
    expect(result.attempts[0]?.decisionReason).toContain("only one attempt");
  });
});

describe("simulation configuration validation", () => {
  it("rejects duplicate provider ids", () => {
    const providers = getProviders();
    const duplicate = providers[0];
    if (!duplicate) {
      throw new Error("Missing test provider");
    }

    expect(() =>
      simulateFailover({
        providers: [duplicate, { ...duplicate, priority: 2 }],
        scenario: getScenario("primary-success"),
      }),
    ).toThrowError(SimulationConfigurationError);
  });

  it("rejects duplicate priorities", () => {
    const providers = getProviders().map((provider) =>
      provider.id === "beacon" ? { ...provider, priority: 1 } : provider,
    );

    expect(() => simulateFailover({ providers, scenario: getScenario("primary-success") })).toThrow(
      /Priority 1 is duplicated/,
    );
  });

  it("rejects invalid priorities", () => {
    const providers = getProviders().map((provider) =>
      provider.id === "beacon" ? { ...provider, priority: 0 } : provider,
    );

    expect(() => simulateFailover({ providers, scenario: getScenario("primary-success") })).toThrow(
      /integer priority/,
    );
  });

  it("rejects a scenario with too few outcomes", () => {
    const providers = getProviders();
    const scenario = getScenario("primary-success");

    expect(() =>
      simulateFailover({
        providers,
        scenario: { ...scenario, outcomes: scenario.outcomes.slice(0, 2) },
      }),
    ).toThrow(/does not define enough outcomes/);
  });

  it("rejects incompatible outcome and failure categories", () => {
    const scenario = getScenario("primary-success");

    expect(() =>
      simulateFailover({
        providers: getProviders(),
        scenario: {
          ...scenario,
          outcomes: [{ outcome: "success", failureCategory: "network", message: "Invalid." }],
        },
      }),
    ).toThrow(/incompatible failure category/);
  });
});

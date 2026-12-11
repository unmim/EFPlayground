import type { SimulationScenario } from "@/lib/simulation/types";

export const SIMULATION_SCENARIOS = [
  {
    id: "primary-success",
    name: "First provider succeeds",
    description: "The highest-priority enabled provider accepts the simulated message.",
    outcomes: [
      { outcome: "success", failureCategory: "none", message: "Simulated acceptance succeeded." },
      { outcome: "success", failureCategory: "none", message: "Simulated acceptance succeeded." },
      { outcome: "success", failureCategory: "none", message: "Simulated acceptance succeeded." },
    ],
  },
  {
    id: "fallback-success",
    name: "First provider fails, second succeeds",
    description: "A definitive failure makes it safe to attempt the next provider.",
    outcomes: [
      {
        outcome: "failure",
        failureCategory: "network",
        message: "Simulated network failure before acceptance.",
      },
      { outcome: "success", failureCategory: "none", message: "Simulated acceptance succeeded." },
      { outcome: "success", failureCategory: "none", message: "Simulated acceptance succeeded." },
    ],
  },
  {
    id: "all-fail",
    name: "Every provider fails",
    description: "Each eligible provider returns a definitive failure.",
    outcomes: [
      {
        outcome: "failure",
        failureCategory: "network",
        message: "Simulated network failure before acceptance.",
      },
      {
        outcome: "failure",
        failureCategory: "rate-limit",
        message: "Simulated provider rate limit rejected the request.",
      },
      {
        outcome: "failure",
        failureCategory: "provider-error",
        message: "Simulated provider error rejected the request.",
      },
    ],
  },
  {
    id: "primary-unavailable",
    name: "First provider is unavailable",
    description: "An unavailable provider did not accept the message, so fallback remains safe.",
    outcomes: [
      {
        outcome: "unavailable",
        failureCategory: "unavailable",
        message: "Simulated provider is unavailable and did not accept the message.",
      },
      { outcome: "success", failureCategory: "none", message: "Simulated acceptance succeeded." },
      { outcome: "success", failureCategory: "none", message: "Simulated acceptance succeeded." },
    ],
  },
  {
    id: "primary-timeout",
    name: "First provider times out",
    description: "A timeout leaves acceptance unknown, so the engine stops without fallback.",
    outcomes: [
      {
        outcome: "timeout",
        failureCategory: "timeout",
        message: "Simulated request timed out before acceptance was known.",
      },
      { outcome: "success", failureCategory: "none", message: "Simulated acceptance succeeded." },
      { outcome: "success", failureCategory: "none", message: "Simulated acceptance succeeded." },
    ],
  },
  {
    id: "primary-ambiguous",
    name: "First provider returns an ambiguous result",
    description: "An unknown acceptance state stops the route to avoid a duplicate delivery.",
    outcomes: [
      {
        outcome: "ambiguous",
        failureCategory: "unknown",
        message: "Simulated provider response left acceptance unknown.",
      },
      { outcome: "success", failureCategory: "none", message: "Simulated acceptance succeeded." },
      { outcome: "success", failureCategory: "none", message: "Simulated acceptance succeeded." },
    ],
  },
] as const satisfies readonly SimulationScenario[];

export const DEFAULT_SCENARIO_ID = SIMULATION_SCENARIOS[0].id;

export function isSimulationScenarioId(
  value: string,
): value is (typeof SIMULATION_SCENARIOS)[number]["id"] {
  return SIMULATION_SCENARIOS.some((scenario) => scenario.id === value);
}

export function getSimulationScenario(id: string): SimulationScenario | undefined {
  return SIMULATION_SCENARIOS.find((scenario) => scenario.id === id);
}

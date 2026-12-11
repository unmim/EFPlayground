import type { ProviderCapability } from "@/lib/providers/types";

export interface ProviderConfig {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  priority: number;
  capabilities: readonly ProviderCapability[];
}

export type AttemptOutcome = "success" | "failure" | "unavailable" | "timeout" | "ambiguous";

export type FailureCategory =
  "none" | "network" | "rate-limit" | "provider-error" | "unavailable" | "timeout" | "unknown";

export type DeliveryState = "accepted" | "not-accepted" | "unknown";

export type FailoverPolicy = "failover-after-definitive-failure" | "stop-after-first-attempt";

export interface ScenarioOutcome {
  outcome: AttemptOutcome;
  failureCategory: FailureCategory;
  message: string;
}

export interface SimulationScenario {
  id: string;
  name: string;
  description: string;
  outcomes: readonly ScenarioOutcome[];
}

export interface SimulationRequest {
  providers: readonly ProviderConfig[];
  scenario: SimulationScenario;
  policy?: FailoverPolicy;
}

export interface AttemptHistoryEntry {
  attemptNumber: number;
  providerId: string;
  providerName: string;
  priority: number;
  outcome: AttemptOutcome;
  failureCategory: FailureCategory;
  deliveryState: DeliveryState;
  message: string;
  decision: "stop" | "continue";
  decisionReason: string;
}

export type SimulationStatus =
  "simulated-success" | "simulated-failure" | "simulated-ambiguous" | "no-eligible-providers";

export interface SimulationResult {
  status: SimulationStatus;
  scenarioId: string;
  policy: FailoverPolicy;
  attempts: readonly AttemptHistoryEntry[];
  finalProviderId: string | null;
  reason: string;
}

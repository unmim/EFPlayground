import type {
  AttemptHistoryEntry,
  DeliveryState,
  FailoverPolicy,
  ProviderConfig,
  ScenarioOutcome,
  SimulationRequest,
  SimulationResult,
} from "@/lib/simulation/types";
import {
  SimulationConfigurationError,
  validateSimulationRequest,
} from "@/lib/simulation/validation";

const DEFAULT_POLICY: FailoverPolicy = "failover-after-definitive-failure";

export function simulateFailover(request: SimulationRequest): SimulationResult {
  const issues = validateSimulationRequest(request);
  if (issues.length > 0) {
    throw new SimulationConfigurationError(issues);
  }

  const policy = request.policy ?? DEFAULT_POLICY;
  const providers = getEligibleProviders(request.providers);

  if (providers.length === 0) {
    return {
      status: "no-eligible-providers",
      scenarioId: request.scenario.id,
      policy,
      attempts: [],
      finalProviderId: null,
      reason: "No enabled provider was eligible for a simulated attempt.",
    };
  }

  return runSimulation(request.scenario, providers, policy);
}

function getEligibleProviders(providers: readonly ProviderConfig[]): ProviderConfig[] {
  return providers
    .filter((provider) => provider.enabled)
    .sort((left, right) => left.priority - right.priority);
}

function runSimulation(
  scenario: SimulationRequest["scenario"],
  providers: readonly ProviderConfig[],
  policy: FailoverPolicy,
): SimulationResult {
  const attempts: AttemptHistoryEntry[] = [];

  for (const [index, provider] of providers.entries()) {
    const scenarioOutcome = scenario.outcomes[index];
    if (!scenarioOutcome) {
      throw new SimulationConfigurationError(["The selected scenario ran out of outcomes."]);
    }

    const isLastProvider = index === providers.length - 1;
    const attempt = createAttempt(
      attempts.length + 1,
      provider,
      scenarioOutcome,
      isLastProvider,
      policy,
    );
    attempts.push(attempt);

    if (attempt.decision === "stop") {
      return createStoppedResult(scenario.id, policy, attempts, provider.id);
    }
  }

  return {
    status: "simulated-failure",
    scenarioId: scenario.id,
    policy,
    attempts,
    finalProviderId: attempts.at(-1)?.providerId ?? null,
    reason: "Every eligible provider failed before simulated acceptance.",
  };
}

function createAttempt(
  attemptNumber: number,
  provider: ProviderConfig,
  outcome: ScenarioOutcome,
  isLastProvider: boolean,
  policy: FailoverPolicy,
): AttemptHistoryEntry {
  const deliveryState = getDeliveryState(outcome.outcome);
  const isSafeToFailover = deliveryState === "not-accepted";
  const shouldContinue =
    isSafeToFailover && !isLastProvider && policy !== "stop-after-first-attempt";

  return {
    attemptNumber,
    providerId: provider.id,
    providerName: provider.name,
    priority: provider.priority,
    outcome: outcome.outcome,
    failureCategory: outcome.failureCategory,
    deliveryState,
    message: outcome.message,
    decision: shouldContinue ? "continue" : "stop",
    decisionReason: getDecisionReason(
      outcome,
      deliveryState,
      shouldContinue,
      isLastProvider,
      policy,
    ),
  };
}

function getDeliveryState(outcome: ScenarioOutcome["outcome"]): DeliveryState {
  if (outcome === "success") {
    return "accepted";
  }
  if (outcome === "failure" || outcome === "unavailable") {
    return "not-accepted";
  }
  return "unknown";
}

function getDecisionReason(
  outcome: ScenarioOutcome,
  deliveryState: DeliveryState,
  shouldContinue: boolean,
  isLastProvider: boolean,
  policy: FailoverPolicy,
): string {
  if (outcome.outcome === "success") {
    return "Stopped after the simulated provider accepted the message; failover was not needed.";
  }
  if (deliveryState === "unknown") {
    return "Stopped because simulated acceptance is unknown; another attempt could duplicate delivery.";
  }
  if (policy === "stop-after-first-attempt") {
    return "Stopped because the selected failover policy allows only one attempt.";
  }
  if (shouldContinue) {
    return "The simulated message was definitively not accepted, so fallback to the next provider is safe.";
  }
  if (isLastProvider) {
    return "Stopped because this was the last eligible provider and it definitively failed.";
  }
  return "Stopped because no safe failover remains.";
}

function createStoppedResult(
  scenarioId: string,
  policy: FailoverPolicy,
  attempts: readonly AttemptHistoryEntry[],
  providerId: string,
): SimulationResult {
  const finalAttempt = attempts.at(-1);
  if (!finalAttempt) {
    throw new SimulationConfigurationError(["A stopped simulation must contain an attempt."]);
  }

  if (finalAttempt.deliveryState === "accepted") {
    return {
      status: "simulated-success",
      scenarioId,
      policy,
      attempts,
      finalProviderId: providerId,
      reason: "The simulated provider accepted the message, so no fallback was attempted.",
    };
  }

  if (finalAttempt.deliveryState === "unknown") {
    return {
      status: "simulated-ambiguous",
      scenarioId,
      policy,
      attempts,
      finalProviderId: providerId,
      reason:
        "The simulated provider left acceptance unknown. The engine stopped to avoid a duplicate delivery.",
    };
  }

  return {
    status: "simulated-failure",
    scenarioId,
    policy,
    attempts,
    finalProviderId: providerId,
    reason:
      "The simulated provider definitively failed, so the simulation ended without acceptance.",
  };
}
